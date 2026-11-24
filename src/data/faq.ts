// Verbatim FAQ content from the old WordPress /faq page (address updated to Dubrovačka 26).
export type FaqBlock = { t: "p"; x: string } | { t: "ul"; i: string[] };
export type FaqEntry = { q: string; a: FaqBlock[] };
export type FaqCategory = { title: string; items: FaqEntry[] };

export const FAQ_CATEGORIES: FaqCategory[] = [
 {
  "title": "Motorcycle Rental",
  "items": [
   {
    "q": "What documents do I need to rent a motorcycle in Croatia?",
    "a": [
     {
      "t": "p",
      "x": "To rent a motorcycle with Funmoto ADVentures you have to be 21 years or older;\nhave to have a valid ID document, either your passport or ID card for EU citizens;\na valid motorcycle licence and a matching category in your licence for all motorcycles over  250cc\nand it is required to have your own travel insurance."
     }
    ]
   },
   {
    "q": "What is your booking policy?",
    "a": [
     {
      "t": "ul",
      "i": [
       "A 30% of deposit per booked motorcycle and duration is placed at the time of booking, as a confirmation of booking. The remaining amount of 70% to pay is due at the time of the rental before the requested booking time just before you take a requested motorcycle."
      ]
     }
    ]
   },
   {
    "q": "What are the payment methods?",
    "a": [
     {
      "t": "ul",
      "i": [
       "Deposit payment is done through our reservation system on the website. You can choose to pay by credit card or PayPal. Once on-site, payment can be done in cash (Euros or Dollars), via credit card or a wire transfer through the payment link."
      ]
     }
    ]
   },
   {
    "q": "Do I have to leave a deposit amount as an insurance before rental?",
    "a": [
     {
      "t": "ul",
      "i": [
       "This deposit is a motorcycle rental liability insurance in case of any damage or theft."
      ]
     },
     {
      "t": "p",
      "x": "Once on-site you will also be charged a deposit by the method of preauthorization hold. We hold a reserve or “freeze” the equivalent amount and the balance is unavailable until the motorcycle is returned. Deposit insurance amount can be done via credit card or in cash. The deposit amount is 300€ and it does not depend on the duration of the booking."
     }
    ]
   },
   {
    "q": "What in case of a motorcycle damage?",
    "a": [
     {
      "t": "p",
      "x": "In case of motorcycle parts damage, those are charged according to the price on the official price list at the current moment of charging.\n\nIf damage exceeds the deposit amount, the additional amount should be covered to match the amount of damage."
     }
    ]
   },
   {
    "q": "Are the motorcycles fully covered by the insurance?",
    "a": [
     {
      "t": "p",
      "x": "Motorcycles are covered by Compulsory Motor Third-Party Liability Insurance in accordance with Croatian law, applied accordingly to the situation to both rider and motorcycle, if an accident on road or with third party included.  Standard Croatian insurers do not underwrite off-road damage for rentals, so the motorcycle damage is handled through the rental agreement policy."
     }
    ]
   },
   {
    "q": "How is the duration of booked time for a day counted?",
    "a": [
     {
      "t": "ul",
      "i": [
       "Booking per day is for a day. If you booked a motorcycle at 9am, it has to be returned by 7pm the same day. In case of running late, you will be charged as if you booked 48 hours. This applies to multiple days of booking – the motorcycle has to be returned by 7pm on the last day of your booking."
      ]
     }
    ]
   },
   {
    "q": "What happens after I book a motorcycle?",
    "a": [
     {
      "t": "ul",
      "i": [
       "Upon booking, you will immediately receive a booking confirmation for the motorcycle. If you booked 3 motorcycles, you will receive 3 automated booking confirmations. This booking confirmation will include your selected motorcycle, selected date, selected duration, contact number and pick up/drop-off location. It will also include our direct contact information and cancellation/no-show policy."
      ]
     },
     {
      "t": "p",
      "x": "If you have not received your automated email confirmation, please check your SPAM folder. If you still cannot locate this email, contact us directly to request new confirmations"
     }
    ]
   },
   {
    "q": "Is it required to book a motorcycle in advance, or can I just show up the day of?",
    "a": [
     {
      "t": "ul",
      "i": [
       "It is required to book a motorcycle in advance, as we want to ensure motorcycles will be prepared."
      ]
     }
    ]
   },
   {
    "q": "How earlier do I have to book the motorcycle?",
    "a": [
     {
      "t": "ul",
      "i": [
       "Motorcycles can be booked the day before. Bookings will be open up to 12 hours before the possible rental. In high season availability cannot be guaranteed so we recommend booking as soon as you organize your travel itinerary."
      ]
     }
    ]
   },
   {
    "q": "What is the minimun and maximum of time can I book the motorcycle?",
    "a": [
     {
      "t": "p",
      "x": "There is no limit on duration of your booking. Motorcycles can be booked for a day or more.  If you want to extend your booking while away, we will charge you as how much days you want to prolongue your booking immediately upon your request. Taken in consideration that it will be possible and the motorcycles are not already booked for the following time."
     }
    ]
   },
   {
    "q": "Does the price change according to the booking duration?",
    "a": [
     {
      "t": "ul",
      "i": [
       "Yes, the price changes according to the booking duration. One or two days of booking have one price set, three to 6 days another price set and seven days or more of booking have their own price set. The longer duration of booking, the lower the price."
      ]
     }
    ]
   },
   {
    "q": "When is the best time to ride in Croatia?",
    "a": [
     {
      "t": "p",
      "x": "The best time to ride in Croatia is April to October."
     },
     {
      "t": "p",
      "x": "Winters on the coastline are mild but in the mountains and hinterland is cold and snow for most part of the winter."
     },
     {
      "t": "p",
      "x": "We reccomend reading our article about the riding season in Croatia at this link:"
     }
    ]
   },
   {
    "q": "Where is the pick-up / drop-off location and how do I get there?",
    "a": [
     {
      "t": "ul",
      "i": [
       "The address of the office and a pick-up/drop-off location is Dubrovačka 26, 21000 Split.",
       "The office and a pick-up/drop-off location is in the city of Split, just 15mins walking distance from the city center. Any taxi service can take you there.",
       "If you would like a transfer to be arranged, please contact us"
      ]
     }
    ]
   },
   {
    "q": "Are there age limitations to rent a motorcycle?",
    "a": [
     {
      "t": "ul",
      "i": [
       "You have to be at least 24 years of age and have to have a driving licence for these categories for at least 3 years to rent motorcycles."
      ]
     }
    ]
   },
   {
    "q": "What is the allowed mileage to ride per day?",
    "a": [
     {
      "t": "p",
      "x": "The allowed mileage to ride in a day of rent is up to 300kms (app 190 miles) for Hondas and up to 400kms (app 250 miles) for a Yamaha. We consider this mileage covered in a day enough to get to see around and for a rider, to not tire both the rider and the motorcycle."
     }
    ]
   },
   {
    "q": "What equipment do I get with the rented motorcycle?",
    "a": [
     {
      "t": "ul",
      "i": [
       "You get an ADV helmet to your size, gloves and a case holder for your mobile placed on the steering to help you navigate around. In case you want more equipment, you can rent gloves, body armor, knee protectors and soft bags in our office. We are equipped and supported by Enduristan ADV motorcycle equipment."
      ]
     }
    ]
   },
   {
    "q": "Is there a possibility of renting a motorcycle equipment at your office?",
    "a": [
     {
      "t": "ul",
      "i": [
       "Yes. We offer body armor, knee protectors and soft bags for rent. All the equipment is supported by Enduristan ADV motorcycle equipment.",
       "We offer also sleeping bags and tents for rent. Although ˝wild camping˝ is not allowed in Croatia, a stay for the night somewhere in nature outside of people’s views won’t be noticeable. But beware of possible passers-by, such as smaller wild animals, wild boar and bears, especially in the mountains."
      ]
     }
    ]
   },
   {
    "q": "What happens in case of a bad weather on my booked date?",
    "a": [
     {
      "t": "ul",
      "i": [
       "If the weather appears to be really bad on your requested booking date (in case of showers or strong wind on the booked date), we will reschedule your booking for the following date, if possible. If not, we will refund you the amount paid during the booking process on the website."
      ]
     }
    ]
   },
   {
    "q": "Do I get refund if I cancel the tour?",
    "a": [
     {
      "t": "p",
      "x": "All cancellation or rescheduling requests must be sent in writing via e-mail to [info@funmoto-adventures.com]. Refunds are calculated based on the date we receive your written notice:\n\nMore than 30 days: Full refund of the paid deposit and any additional payments made, minus bank/Stripe processing fees — or free rescheduling (subject to availability).\n15 to 30 days:\t50% refund of the paid deposit and any additional payments made, minus bank/Stripe processing fees.\n3 to 15 days:\tThe 30% booking deposit is non-refundable; any additional payments made beyond the deposit are refunded in full.\nLess than 3 days or No-Show:\t100% non-refundable. No refund is issued for late cancellations, no-shows, early returns, or arriving without valid required documents (Category A or A2 license, passport/ID, or minimum age 21). Regardless of time frame, we request that you let us know by email, contact form or by phone at +385 91 545 3696 if you do not plan to attend so we re-open bookings."
     }
    ]
   },
   {
    "q": "What is your cancellation policy?",
    "a": [
     {
      "t": "p",
      "x": "All cancellation or rescheduling requests must be sent in writing via e-mail to [info@funmoto-adventures.com]. Refunds are calculated based on the date we receive your written notice:\n\nMore than 30 days: Full refund of the paid deposit and any additional payments made, minus bank/Stripe processing fees — or free rescheduling (subject to availability).\n15 to 30 days:\t50% refund of the paid deposit and any additional payments made, minus bank/Stripe processing fees.\n3 to 15 days:\tThe 30% booking deposit is non-refundable; any additional payments made beyond the deposit are refunded in full.\nLess than 3 days or No-Show:\t100% non-refundable. No refund is issued for late cancellations, no-shows, early returns, or arriving without valid required documents (Category A or A2 license, passport/ID, or minimum age 21). Regardless of time frame, we request that you let us know by email, contact form or by phone at +385 91 545 3696 if you do not plan to attend so we re-open bookings."
     }
    ]
   }
  ]
 },
 {
  "title": "One-Day Tours",
  "items": [
   {
    "q": "What documents do I need to rent a motorcycle in Croatia?",
    "a": [
     {
      "t": "p",
      "x": "To rent a motorcycle with Funmoto ADVentures you have to be 21 years or older;\nhave to have a valid ID document, either your passport or ID card for EU citizens;\na valid motorcycle licence and a matching category in your licence for all motorcycles over  250cc\nand it is required to have your own travel insurance."
     }
    ]
   },
   {
    "q": "What is your booking policy?",
    "a": [
     {
      "t": "ul",
      "i": [
       "A 30% of deposit per booked tour per person is placed at the time of booking, as a confirmation of booking. The remaining amount of 70% is due to pay before the start of the tour."
      ]
     }
    ]
   },
   {
    "q": "What are the payment methods?",
    "a": [
     {
      "t": "ul",
      "i": [
       "Deposit payment is done through our reservation system on the website. You can choose to pay by credit card or PayPal. Once on-site, payment can be done in cash (Euros or Dollars), via credit card or a wire transfer through the payment link."
      ]
     }
    ]
   },
   {
    "q": "Do I have to leave a deposit amount as an insurance before the tour?",
    "a": [
     {
      "t": "ul",
      "i": [
       "Yes. This deposit is a motorcycle rental liability insurance in case of any damage or theft."
      ]
     },
     {
      "t": "p",
      "x": "Once on-site you will also be charged a deposit by the method of preauthorization hold. We hold a reserve or “freeze” the equivalent amount and the balance is unavailable until the motorcycle is returned. Deposit insurance amount can be done via credit card or in cash. The deposit amount is 300€ and it does not depend on the duration of the booking."
     }
    ]
   },
   {
    "q": "What in case of a motorcycle damage?",
    "a": [
     {
      "t": "p",
      "x": "In case of motorcycle parts damage, those are charged according to the price on the official price list at the current moment of charging.\n\nIf damage exceeds the deposit amount, the additional amount should be covered to match the amount of damage."
     }
    ]
   },
   {
    "q": "Are the motorcycles fully covered by the insurance?",
    "a": [
     {
      "t": "ul",
      "i": [
       "Motorcycles are covered by Compulsory Motor Third-Party Liability Insurance in accordance with Croatian law, applied accordingly to the situation to both rider and motorcycle, if an accident on road or with third party included.  Standard Croatian insurers do not underwrite off-road damage for rentals, so the motorcycle damage is handled through the rental agreement policy."
      ]
     }
    ]
   },
   {
    "q": "Can I book a one-day tour for just one person?",
    "a": [
     {
      "t": "p",
      "x": "Absolutely. If wanted a private tour of one or multi days, or individual training, please contact us. If you would like to be connected with a group, we will try, if possible."
     }
    ]
   },
   {
    "q": "What happens after I book a tour?",
    "a": [
     {
      "t": "p",
      "x": "Upon booking, you will immediately receive a booking confirmation for the selected tour and motorcycle, if chosen. If you booked a tour and motorcycles for 3 people, you will receive 3 automated booking confirmations. This booking confirmation will include your selected tour, selected motorcycle (if chosen), selected date, selected duration, contact number and pick up/drop-off location. It will also include our direct contact information and cancellation/no-show policy."
     },
     {
      "t": "ul",
      "i": [
       "If you have not received your automated email confirmation, please check your SPAM folder. If you still cannot locate this email, contact us directly to request new confirmations."
      ]
     }
    ]
   },
   {
    "q": "Is it required to book a guided tour in advance, or can I just show up the day of?",
    "a": [
     {
      "t": "ul",
      "i": [
       "It is required to book a guided tour in advance, as we want to ensure the availability of the guide and motorcycles."
      ]
     }
    ]
   },
   {
    "q": "How much in advance do I have to book the guided tour?",
    "a": [
     {
      "t": "ul",
      "i": [
       "Guided one-day tours can be booked the day before. Bookings will be open up to 24 hours before the possible rental. In high season (June to September) availability cannot be guaranteed so we recommend booking as soon as you organize your travel itinerary."
      ]
     }
    ]
   },
   {
    "q": "Can I book a guided one-day tour and ride my own motorcycle?",
    "a": [
     {
      "t": "ul",
      "i": [
       "Yes. These are adventure tours with riding light off-road trails and connecting roads. If you consider your motorcycle adequate for such riding, you can only book the guided tour without booking the motorcycle. During the booking process, there will be an option to choose a motorcycle for the tour or to note that you will be riding your own motorcycle. Base cost of the tours cover guide service and miscellaneous expenses (food, ferry tickets, etc. – depending on the tour)."
      ]
     }
    ]
   },
   {
    "q": "Where is the pick-up/drop-off location and how do I get there?",
    "a": [
     {
      "t": "ul",
      "i": [
       "The address of the office and a pick-up/drop-off location is Dubrovačka 26, 21000 Split.",
       "The office and a pick-up/drop-off location is in the city of Split, just 15mins walking distance from the city center. Any taxi service can take you there.",
       "If you would like a transfer to be arranged, please contact us"
      ]
     }
    ]
   },
   {
    "q": "How many people are on each tour?",
    "a": [
     {
      "t": "ul",
      "i": [
       "We offer private and semi-private tours of 2 to max 7 people.",
       "If you would like to book a private tour for your group, please contact us.",
       "If you would like to book a private tour for just one person, please contact us."
      ]
     }
    ]
   },
   {
    "q": "What to expect on tour?",
    "a": [
     {
      "t": "ul",
      "i": [
       "Tours are designed as sightseeing light enduro rides reachable to a wide range of riders.",
       "Mid-level of offroad riding experience is required.",
       "Trails are 70/30 offroad/onroad, open offroad trails with connecting roads, offering viewpoints and stops along the way.",
       "Professional guide will introduce you to history and the most interesting information at stops."
      ]
     }
    ]
   },
   {
    "q": "What is included in one-day tours?",
    "a": [
     {
      "t": "ul",
      "i": [
       "One-day tours include a guide service and miscellaneous expenses (food, ferry tickets, etc. – depending on the tour).",
       "1 day above and beyond Split Tour includes a guide and lunch with drinks and a horse ride.",
       "1 day island tour includes return ferry tickets for passengers and motorcycles, a guide and dinner with drinks.",
       "Cost calculation on each tour booking page will tell you the exact price for your specific tour, including options you choose: motorcycle (if chosen), riding gear, accommodation type,…!"
      ]
     }
    ]
   },
   {
    "q": "What is not included in one-day tours?",
    "a": [
     {
      "t": "ul",
      "i": [
       "Motorcycle",
       "Gas.",
       "Snacks and drinks during the day for a one-day island tour.",
       "Any personal expenses.",
       "Tips."
      ]
     }
    ]
   },
   {
    "q": "Can I rent riding gear at you office?",
    "a": [
     {
      "t": "p",
      "x": "Yes. We offer body armor, knee protectors and ADV boots in various sizes for rent. The price is 35 euros per person per day for a complete equipment."
     }
    ]
   },
   {
    "q": "How long does a one-day tour last?",
    "a": [
     {
      "t": "ul",
      "i": [
       "One-day tours are designed for the pleasure of riding, sightseeing and some leisure time, dependable on the preferences of the riders. Duration of a one-day tour around Split lasts for about 10 hours altogether with lunch and breaks. Duration of a one-day island tour depends on the ferry timetables but expected duration of the whole tour is up to 14 hours together with the time on the ferry and dinner."
      ]
     }
    ]
   },
   {
    "q": "What is the mileage covered on one-day tours?",
    "a": [
     {
      "t": "p",
      "x": "Mileage covered on one-day tours is a little over 100kms (app 65 miles), depending on the tour. We consider this mileage covered in a day enough to get to see around, enjoy the views, stop for a break or sightseeing and maybe for a short swim, if it is swimming season. From our experience, it is quite enough for a rider, not to tire both the rider and the motorcycle."
     }
    ]
   },
   {
    "q": "What equipment do I get for the tour?",
    "a": [
     {
      "t": "p",
      "x": "Renting a motorcycle within the tour ensures you get an ADV helmet, gloves and a case holder for your mobile placed on the steering to help you navigate around. In case you want more equipment, you can rent body armor, knee protectors, ADV boots and soft bags in our office. We are supported by Enduristan ADV motorcycle equipment."
     }
    ]
   },
   {
    "q": "What should I bring?",
    "a": [
     {
      "t": "ul",
      "i": [
       "A bottle of water, your rucksack (if you don’t have one, you can rent a soft bag in our office) with your personal belongings, spare clothes, sunscream, sunglasses and all the essentials you consider potentially necessary for you on this tour.",
       "Snacks for a half-day break on one-day island tours."
      ]
     }
    ]
   },
   {
    "q": "When is the best time to ride in Croatia?",
    "a": [
     {
      "t": "p",
      "x": "The best time to ride in Croatia is April to October."
     },
     {
      "t": "p",
      "x": "Winters on the coastline are mild but in the mountains and hinterland is cold and snow for most part of the winter."
     },
     {
      "t": "p",
      "x": "We reccomend reading our article about the riding season in Croatia at this link:"
     }
    ]
   },
   {
    "q": "What happens in case of a bad weather on my booked date?",
    "a": [
     {
      "t": "p",
      "x": "If the weather appears to be really bad on your requested booking date (in case of showers or strong wind on the booked date), we will reschedule your booking for the following date, if possible. If not, we will refund you the amount paid during the booking process on the website."
     }
    ]
   },
   {
    "q": "Do I get refund if I cancel the tour?",
    "a": [
     {
      "t": "p",
      "x": "All cancellation or rescheduling requests must be sent in writing via e-mail to [info@funmoto-adventures.com]. Refunds are calculated based on the date we receive your written notice:\n\nMore than 30 days: Full refund of the paid deposit and any additional payments made, minus bank/Stripe processing fees — or free rescheduling (subject to availability).\n15 to 30 days:\t50% refund of the paid deposit and any additional payments made, minus bank/Stripe processing fees.\n3 to 15 days:\tThe 30% booking deposit is non-refundable; any additional payments made beyond the deposit are refunded in full.\nLess than 3 days or No-Show:\t100% non-refundable. No refund is issued for late cancellations, no-shows, early returns, or arriving without valid required documents (Category A or A2 license, passport/ID, or minimum age 21). Regardless of time frame, we request that you let us know by email, contact form or by phone at +385 91 545 3696 if you do not plan to attend so we re-open bookings."
     }
    ]
   },
   {
    "q": "What is your cancellation policy?",
    "a": [
     {
      "t": "p",
      "x": "All cancellation or rescheduling requests must be sent in writing via e-mail to [info@funmoto-adventures.com]. Refunds are calculated based on the date we receive your written notice:\n\nMore than 30 days: Full refund of the paid deposit and any additional payments made, minus bank/Stripe processing fees — or free rescheduling (subject to availability).\n15 to 30 days:\t50% refund of the paid deposit and any additional payments made, minus bank/Stripe processing fees.\n3 to 15 days:\tThe 30% booking deposit is non-refundable; any additional payments made beyond the deposit are refunded in full.\nLess than 3 days or No-Show:\t100% non-refundable. No refund is issued for late cancellations, no-shows, early returns, or arriving without valid required documents (Category A or A2 license, passport/ID, or minimum age 21). Regardless of time frame, we request that you let us know by email, contact form or by phone at +385 91 545 3696 if you do not plan to attend so we re-open bookings."
     }
    ]
   }
  ]
 },
 {
  "title": "Multi-Day Tours",
  "items": [
   {
    "q": "What documents do I need to rent a motorcycle in Croatia?",
    "a": [
     {
      "t": "p",
      "x": "To rent a motorcycle with Funmoto ADVentures you have to be 21 years or older;\nhave to have a valid ID document, either your passport or ID card for EU citizens;\na valid motorcycle licence and a matching category in your licence for all motorcycles over  250cc\nand it is required to have your own travel insurance."
     }
    ]
   },
   {
    "q": "What is your booking policy?",
    "a": [
     {
      "t": "p",
      "x": "A 30% of deposit per booked tour per person is placed at the time of booking, as a confirmation of booking. The remaining amount of 70% to pay is due at the time of the rental before the requested booking time just before you take a requested motorcycle."
     }
    ]
   },
   {
    "q": "What are the payment methods?",
    "a": [
     {
      "t": "p",
      "x": "Deposit payment is done through our reservation system on the website. You can choose to pay by credit card or PayPal. Once on-site, payment can be done in cash (Euros or Dollars), via credit card or a wire transfer through the payment link."
     }
    ]
   },
   {
    "q": "Do I have to leave a deposit amount as an insurance before the tour?",
    "a": [
     {
      "t": "p",
      "x": "Yes. This deposit is a motorcycle rental liability insurance in case of any damage or theft."
     },
     {
      "t": "p",
      "x": "Once on-site you will also be charged a deposit by the method of preauthorization hold. We hold a reserve or “freeze” the equivalent amount and the balance is unavailable until the motorcycle is returned. Deposit insurance amount can be done via credit card or in cash. The deposit amount is 300€ per motorcycle and it does not depend on the duration of the booking."
     }
    ]
   },
   {
    "q": "What in case of a motorcycle damage?",
    "a": [
     {
      "t": "p",
      "x": "In case of motorcycle parts damage, those are charged according to the price on the official price list at the current moment of charging.\n\nIf damage exceeds the deposit amount, the additional amount should be covered to match the amount of damage."
     }
    ]
   },
   {
    "q": "Are the motorcycles fully covered by the insurance?",
    "a": [
     {
      "t": "p",
      "x": "Motorcycles are covered by Compulsory Motor Third-Party Liability Insurance in accordance with Croatian law, applied accordingly to the situation to both rider and motorcycle, if an accident on road or with third party included.  Standard Croatian insurers do not underwrite off-road damage for rentals, so the motorcycle damage is handled through the rental agreement policy."
     }
    ]
   },
   {
    "q": "Can I book a multi-day tour for just one person?",
    "a": [
     {
      "t": "p",
      "x": "Absolutely. If wanted a private tour of one or multi days, or individual training, please contact us. If you would like to be connected with a group, we will try, if possible."
     }
    ]
   },
   {
    "q": "What happens after I book a tour?",
    "a": [
     {
      "t": "p",
      "x": "Upon booking, you will immediately receive a booking confirmation for the selected tour and motorcycle. If you booked a tour and motorcycles for 3 people, you will receive 3 automated booking confirmations. This booking confirmation will include your selected tour, selected motorcycle, selected date, selected duration, contact number and pick up/drop-off location. It will also include our direct contact information and cancellation/no-show policy."
     },
     {
      "t": "p",
      "x": "If you have not received your automated email confirmation, please check your SPAM folder. If you still cannot locate this email, contact us directly to request new confirmations."
     }
    ]
   },
   {
    "q": "Is it required to book a guided tour in advance, or can I just show up the day of?",
    "a": [
     {
      "t": "p",
      "x": "It is required to book a guided tour in advance, as we want to ensure the availability of the guide and that motorcycles will be prepared."
     }
    ]
   },
   {
    "q": "How much in advance do I have to book the tour?",
    "a": [
     {
      "t": "ul",
      "i": [
       "We recommend booking at least 3 weeks prior to planned tour. It is recommended especially in high season (June to September) since these tours include booking the accommodation on various locations and we cannot guarantee availability."
      ]
     }
    ]
   },
   {
    "q": "Can I book a guided multi-day tour and ride my own motorcycle?",
    "a": [
     {
      "t": "ul",
      "i": [
       "Yes. These are adventure tours with riding light off-road trails and connecting roads. If you consider your motorcycle adequate for such riding, you can only book the guided tour without booking the motorcycle. During the booking process, there will be an option to choose a motorcycle for the tour or to note that you will be riding your own motorcycle. Base cost of the tours cover guide service and miscellaneous expenses (food, accommodation, fery tickets, etc. – depending on the tour)."
      ]
     }
    ]
   },
   {
    "q": "How earlier do I have to book the guided tour?",
    "a": [
     {
      "t": "p",
      "x": "Guided multi-day tours can be booked e days before the latest. Bookings will be open up to 72 hours before the possible tour. In high season availability cannot be guaranteed so we recommend booking as soon as you organize your travel itinerary."
     }
    ]
   },
   {
    "q": "Where is the pick-up/drop-off location and how do I get there?",
    "a": [
     {
      "t": "ul",
      "i": [
       "The address of the office and a pick-up/drop-off location is Dubrovačka 26, 21000 Split.",
       "The office and a pick-up/drop-off location is in the city of Split, just 15mins walking distance from the city center. Any taxi service can take you there.",
       "If you would like a transfer to be arranged, please contact us"
      ]
     }
    ]
   },
   {
    "q": "How many people are on each tour?",
    "a": [
     {
      "t": "ul",
      "i": [
       "We offer private and semi-private tours of 2 to max 7 people.",
       "If you would like to book a private tour for your group, please contact us.",
       "If you would like to book a private tour for just one person, please contact us."
      ]
     }
    ]
   },
   {
    "q": "What to expect on tour?",
    "a": [
     {
      "t": "ul",
      "i": [
       "Tours are designed as sightseeing light enduro rides reachable to a wide range of riders.",
       "Mid-level of offroad riding experience is required.",
       "Trails are 70/30 offroad/onroad, open offroad trails with connecting roads, offering viewpoints and stops along the way.",
       "Professional guide will introduce you to history and the most interesting information at stops.",
       "Accommodation is based on 2 or 3 bedded rooms with breakfast and within walking or short riding distance to restaurants and shops."
      ]
     }
    ]
   },
   {
    "q": "What is included in the price of multi-day tours?",
    "a": [
     {
      "t": "p",
      "x": "Multi-day tours include a guide and accommodation with breakfast (if the stay is in hotels or private accommodation). Food and drinks are not included as it depends on the stay, the given offer and guests’ food preferences. But recommendations will be given from your guide upon arrival at the certain destination."
     },
     {
      "t": "ul",
      "i": [
       "Cost calculation on each tour booking page will tell you the exact price for your specific tour, including options you choose: motorcycle (if chosen), riding gear, accommodation type,…!"
      ]
     }
    ]
   },
   {
    "q": "What is not included in the price of multi-day tours?",
    "a": [
     {
      "t": "ul",
      "i": [
       "Motorcycle",
       "Gas.",
       "Food and drinks.",
       "Any personal expenses.",
       "Tips."
      ]
     }
    ]
   },
   {
    "q": "What equipment do I get for the tour?",
    "a": [
     {
      "t": "p",
      "x": "Renting a motorcycle within the tour ensures you get an ADV helmet, gloves and a case holder for your mobile placed on the steering to help you navigate around. In case you want more equipment, you can rent body armor, knee protectors and soft bags in our office. We are supported by Enduristan ADV motorcycle equipment."
     }
    ]
   },
   {
    "q": "Can I rent riding gear at your office?",
    "a": [
     {
      "t": "ul",
      "i": [
       "Yes. We offer body armor, knee protectors and ADV boots in various sizes for rent. The price is 35 euros per person per day for a complete equipment.",
       "We also offer sleeping bags and tens for rent. The price is 20 euros per night."
      ]
     }
    ]
   },
   {
    "q": "What is the accomodation on multi-day tours?",
    "a": [
     {
      "t": "ul",
      "i": [
       "The accommodation on multi-day tours is based on 2 or 3 bedded rooms in hotels, hostels or private accommodation.",
       "You can choose to rent sleeping bags and tents at our office for the price of 20 euros per person per night."
      ]
     }
    ]
   },
   {
    "q": "Can I book a guided tour without a stay in the accommodation?",
    "a": [
     {
      "t": "ul",
      "i": [
       "We offer sleeping bags and tents for rent, and the price of the tour lowers by the price of the planned accommodation. Combinations of a stay in a mountain dorms or mountain huts can be made, depending on the route and availability."
      ]
     }
    ]
   },
   {
    "q": "What is the mileage covered on multi-day tours?",
    "a": [
     {
      "t": "p",
      "x": "Mileage covered on single-day tours is a little over 150kms (app. 95 miles), depending on the tour. Tours are designed for the pleasure of riding, sightseeing and some leisure time, dependable on the preferences of the riders. We consider this mileage covered in a day enough to get to see around, enjoy the views, stop for a break and sightseeing. From our experience, it is quite enough for a rider, not to tire both the rider and the motorcycle."
     }
    ]
   },
   {
    "q": "What should I bring?",
    "a": [
     {
      "t": "p",
      "x": "A bottle of water, your rucksack (if you don’t have one, you can rent a soft bag in our office) with your personal belongings, spare clothes, snacks and drinks for during the day, sunscream, sunglasses and all the essentials you consider potentially necessary for you on this tour."
     }
    ]
   },
   {
    "q": "When is the best time to ride in Croatia?",
    "a": [
     {
      "t": "p",
      "x": "The best time to ride in Croatia is April to October."
     },
     {
      "t": "p",
      "x": "Winters on the coastline are mild but in the mountains and hinterland is cold and snow for most part of the winter."
     },
     {
      "t": "p",
      "x": "We reccomend reading our article about the riding season in Croatia at this link:"
     }
    ]
   },
   {
    "q": "What happens in case of a bad weather on my booked date?",
    "a": [
     {
      "t": "p",
      "x": "If the weather appears to be really bad on your booked date (in case of showers or strong wind), we will reschedule your booking for the following date, if possible. If not, we will refund you the amount paid during the booking process on the website."
     }
    ]
   },
   {
    "q": "Do I get refund if I cancel the tour?",
    "a": [
     {
      "t": "p",
      "x": "All cancellation or rescheduling requests must be sent in writing via e-mail to [info@funmoto-adventures.com]. Refunds are calculated based on the date we receive your written notice:\n\nMore than 30 days: Full refund of the paid deposit and any additional payments made, minus bank/Stripe processing fees — or free rescheduling (subject to availability).\n15 to 30 days:\t50% refund of the paid deposit and any additional payments made, minus bank/Stripe processing fees.\n3 to 15 days:\tThe 30% booking deposit is non-refundable; any additional payments made beyond the deposit are refunded in full.\nLess than 3 days or No-Show:\t100% non-refundable. No refund is issued for late cancellations, no-shows, early returns, or arriving without valid required documents (Category A or A2 license, passport/ID, or minimum age 21). Regardless of time frame, we request that you let us know by email, contact form or by phone at +385 91 545 3696 if you do not plan to attend so we re-open bookings."
     }
    ]
   },
   {
    "q": "What is your cancellation policy?",
    "a": [
     {
      "t": "p",
      "x": "All cancellation or rescheduling requests must be sent in writing via e-mail to [info@funmoto-adventures.com]. Refunds are calculated based on the date we receive your written notice:\n\nMore than 30 days: Full refund of the paid deposit and any additional payments made, minus bank/Stripe processing fees — or free rescheduling (subject to availability).\n15 to 30 days:\t50% refund of the paid deposit and any additional payments made, minus bank/Stripe processing fees.\n3 to 15 days:\tThe 30% booking deposit is non-refundable; any additional payments made beyond the deposit are refunded in full.\nLess than 3 days or No-Show:\t100% non-refundable. No refund is issued for late cancellations, no-shows, early returns, or arriving without valid required documents (Category A or A2 license, passport/ID, or minimum age 21). Regardless of time frame, we request that you let us know by email, contact form or by phone at +385 91 545 3696 if you do not plan to attend so we re-open bookings."
     }
    ]
   }
  ]
 }
];
