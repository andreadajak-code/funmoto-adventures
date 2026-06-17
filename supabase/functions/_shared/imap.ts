// Minimal IMAP-over-TLS client for Deno (Supabase Edge runtime).
// Supports: LOGIN, SELECT, UID SEARCH, UID FETCH (raw + flags), STORE flags, EXPUNGE.

export interface FetchedMessage {
  uid: number;
  flags: string[];
  raw: Uint8Array;
  size?: number;
}

const enc = new TextEncoder();

export class ImapClient {
  private conn!: Deno.TlsConn;
  private buf = new Uint8Array(0);
  private tagN = 0;

  constructor(
    private host: string,
    private port: number,
    private user: string,
    private pass: string,
  ) {}

  async connect(): Promise<void> {
    this.conn = await Deno.connectTls({ hostname: this.host, port: this.port });
    // Read server greeting (untagged * OK ...)
    await this.readLineRaw();
  }

  close() {
    try {
      this.conn?.close();
    } catch (_) {
      // ignore
    }
  }

  private nextTag(): string {
    this.tagN += 1;
    return `A${this.tagN.toString().padStart(4, "0")}`;
  }

  private async send(line: string): Promise<void> {
    await this.conn.write(enc.encode(line));
  }

  // Pull more bytes from the socket into the buffer. Returns false on EOF.
  private async fill(): Promise<boolean> {
    const tmp = new Uint8Array(65536);
    const n = await this.conn.read(tmp);
    if (n === null) return false;
    const merged = new Uint8Array(this.buf.length + n);
    merged.set(this.buf, 0);
    merged.set(tmp.subarray(0, n), this.buf.length);
    this.buf = merged;
    return true;
  }

  // Read a single CRLF-terminated line, returned as a string without CRLF.
  private async readLineRaw(): Promise<string> {
    while (true) {
      const idx = this.indexOfCRLF();
      if (idx >= 0) {
        const line = this.buf.subarray(0, idx);
        this.buf = this.buf.subarray(idx + 2);
        return new TextDecoder("utf-8").decode(line);
      }
      const more = await this.fill();
      if (!more) {
        const rest = new TextDecoder("utf-8").decode(this.buf);
        this.buf = new Uint8Array(0);
        return rest;
      }
    }
  }

  private indexOfCRLF(): number {
    for (let i = 0; i + 1 < this.buf.length; i++) {
      if (this.buf[i] === 13 && this.buf[i + 1] === 10) return i;
    }
    return -1;
  }

  // Read exactly n raw bytes.
  private async readN(n: number): Promise<Uint8Array> {
    while (this.buf.length < n) {
      const more = await this.fill();
      if (!more) break;
    }
    const out = this.buf.subarray(0, n);
    const copy = new Uint8Array(out);
    this.buf = this.buf.subarray(out.length);
    return copy;
  }

  // Run a command that returns no literal payloads; collect untagged lines.
  private async command(cmd: string): Promise<string[]> {
    const tag = this.nextTag();
    await this.send(`${tag} ${cmd}\r\n`);
    const lines: string[] = [];
    while (true) {
      const line = await this.readLineRaw();
      if (line.startsWith(`${tag} `)) {
        if (!/^A\d+ OK/i.test(line)) {
          throw new Error(`IMAP command failed: ${cmd.split(" ")[0]} -> ${line}`);
        }
        break;
      }
      lines.push(line);
    }
    return lines;
  }

  async login(): Promise<void> {
    // Quote the password to be safe with special chars.
    const q = (s: string) => `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
    await this.command(`LOGIN ${q(this.user)} ${q(this.pass)}`);
  }

  // Returns UIDNEXT/UIDVALIDITY for the selected mailbox.
  async select(mailbox: string): Promise<{ uidnext: number; uidvalidity: number; exists: number }> {
    const lines = await this.command(`SELECT "${mailbox}"`);
    let uidnext = 0, uidvalidity = 0, exists = 0;
    for (const l of lines) {
      const un = l.match(/\[UIDNEXT (\d+)\]/i);
      if (un) uidnext = parseInt(un[1]);
      const uv = l.match(/\[UIDVALIDITY (\d+)\]/i);
      if (uv) uidvalidity = parseInt(uv[1]);
      const ex = l.match(/^\* (\d+) EXISTS/i);
      if (ex) exists = parseInt(ex[1]);
    }
    return { uidnext, uidvalidity, exists };
  }

  // List mailbox names.
  async listMailboxes(): Promise<string[]> {
    const lines = await this.command(`LIST "" "*"`);
    const names: string[] = [];
    for (const l of lines) {
      const m = l.match(/^\* LIST \([^)]*\) "?[^" ]*"? "?([^"]+)"?\s*$/);
      if (m) names.push(m[1]);
    }
    return names;
  }

  // UID search; returns sorted uids.
  async searchUids(criteria = "ALL"): Promise<number[]> {
    const lines = await this.command(`UID SEARCH ${criteria}`);
    const uids: number[] = [];
    for (const l of lines) {
      const m = l.match(/^\* SEARCH(.*)$/i);
      if (m) {
        for (const tok of m[1].trim().split(/\s+/)) {
          const n = parseInt(tok);
          if (!isNaN(n)) uids.push(n);
        }
      }
    }
    return uids.sort((a, b) => a - b);
  }

  // Fetch one message raw (RFC822) + flags by UID.
  async fetchMessage(uid: number): Promise<FetchedMessage | null> {
    const tag = this.nextTag();
    await this.send(`${tag} UID FETCH ${uid} (UID FLAGS BODY.PEEK[])\r\n`);
    let raw: Uint8Array | null = null;
    let flags: string[] = [];
    while (true) {
      const line = await this.readLineRaw();
      const fm = line.match(/FLAGS \(([^)]*)\)/i);
      if (fm) flags = fm[1].split(/\s+/).filter(Boolean);
      const lit = line.match(/\{(\d+)\}\s*$/);
      if (lit) {
        raw = await this.readN(parseInt(lit[1]));
        await this.readLineRaw(); // consume trailing ")" line
        continue;
      }
      if (line.startsWith(`${tag} `)) {
        if (!/^A\d+ OK/i.test(line)) return null;
        break;
      }
    }
    return raw ? { uid, flags, raw } : null;
  }

  // Fetch lightweight headers + size so sync can skip expensive huge-body parsing.
  async fetchMessageHeader(uid: number): Promise<FetchedMessage | null> {
    const tag = this.nextTag();
    await this.send(`${tag} UID FETCH ${uid} (UID FLAGS RFC822.SIZE BODY.PEEK[HEADER])\r\n`);
    let raw: Uint8Array | null = null;
    let flags: string[] = [];
    let size: number | undefined;
    while (true) {
      const line = await this.readLineRaw();
      const fm = line.match(/FLAGS \(([^)]*)\)/i);
      if (fm) flags = fm[1].split(/\s+/).filter(Boolean);
      const sm = line.match(/RFC822\.SIZE (\d+)/i);
      if (sm) size = parseInt(sm[1]);
      const lit = line.match(/\{(\d+)\}\s*$/);
      if (lit) {
        raw = await this.readN(parseInt(lit[1]));
        await this.readLineRaw();
        continue;
      }
      if (line.startsWith(`${tag} `)) {
        if (!/^A\d+ OK/i.test(line)) return null;
        break;
      }
    }
    return raw ? { uid, flags, raw, size } : null;
  }

  // Add or remove a flag on a UID (e.g. \\Seen, \\Flagged, \\Deleted).
  async storeFlag(uid: number, flag: string, add: boolean): Promise<void> {
    const op = add ? "+FLAGS" : "-FLAGS";
    await this.command(`UID STORE ${uid} ${op} (${flag})`);
  }

  async expunge(): Promise<void> {
    await this.command(`EXPUNGE`);
  }

  async logout(): Promise<void> {
    try {
      await this.command(`LOGOUT`);
    } catch (_) {
      // ignore
    }
  }
}