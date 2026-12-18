export const articles = [
  {
    slug:'compare-transfer-costs',title:'How to compare two transfer offers',
    intro:'A bigger advertised rate can still leave less in the recipient’s account. A fixed budget makes the difference easy to see.',
    parts:[
      ['Start with the same budget','Suppose you want to spend 1,000 MYR in total. If a provider adds its fee on top, reduce the amount to be converted until the total debit is 1,000 MYR. Repeat this for every offer.'],
      ['Subtract fees before converting','For example, a provider charges 8 MYR and offers 22.10 INR per MYR. That leaves 992 MYR to convert. The payout is 992 × 22.10, or 21,923.20 INR.'],
      ['Compare the payout','A second offer of 22.00 INR per MYR with no fee delivers 22,000 INR. In this example the lower rate gives the recipient 76.80 INR more. Check for separate receiving charges before choosing.'],
    ],
    link:'/compare',action:'Compare provider quotes',
  },{
    slug:'exchange-rates',title:'What an exchange rate tells you',
    intro:'Use a market reference rate as a starting point when you check provider prices.',
    parts:[
      ['Read the pair from left to right','For SGD to INR, the rate is the number of Indian rupees for one Singapore dollar. A rate of 70 means that 100 SGD converts to 7,000 INR before fees. These figures are illustrative.'],
      ['Measure the difference','If the reference rate is 70 and a provider offers 69.50, the difference is 0.50 INR per SGD. Across 1,000 SGD that is 500 INR before any additional fee. Compare quotes taken at about the same time.'],
      ['Check the timestamp','Daily charts show previous reference rates. The converter uses a more frequent feed when available. A gap between the two can reflect a different update time. The provider’s final quote determines the actual price.'],
    ],
    link:'/rates',action:'Explore exchange rates',
  },{
    slug:'first-transfer',title:'What to check before choosing a provider',
    intro:'The final payout matters, but the recipient also needs to be able to collect the money on time.',
    parts:[
      ['Match the collection method','Check whether the recipient wants money in a bank account or needs another option, such as cash pickup. Compare prices for the same delivery method.'],
      ['Read the offer conditions','Look for first-transfer limits, minimum amounts, expiry times and payment method restrictions. Compare the standard price separately if this will be a regular transfer.'],
      ['Check the final screen','Confirm the total debit, final payout, arrival estimate and recipient details directly with the provider. If the quote changed while you were comparing, update your comparison before deciding.'],
    ],
    link:'/providers',action:'Browse providers',
  },
]
