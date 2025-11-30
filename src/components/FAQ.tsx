import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const faqs = [
  {
    question: 'How much does junk removal cost in Weatherford, TX?',
    answer: 'Our junk removal pricing in Weatherford starts at $75 for single items and ranges from $175-$700 depending on the volume of junk. We offer transparent, upfront pricing with no hidden fees. Text us photos of your items to (682) 393-7838 for an instant, accurate quote.'
  },
  {
    question: 'Do you offer same-day junk removal service?',
    answer: 'Yes! We offer same-day junk removal service in Weatherford and Parker County based on availability. Call us at (682) 393-7838 as early as possible to schedule your same-day pickup.'
  },
  {
    question: 'What items can you remove?',
    answer: 'We remove almost anything! Furniture, appliances, electronics, mattresses, yard waste, construction debris, hot tubs, exercise equipment, and more. We handle both residential and commercial junk removal. If you\'re unsure, just text us photos and we\'ll let you know.'
  },
  {
    question: 'Do I need to be present during junk removal?',
    answer: 'Not necessarily. As long as the items are accessible and you\'ve clearly marked what needs to be removed, we can complete the job without you being present. However, many customers prefer to be there to ensure everything goes smoothly.'
  },
  {
    question: 'How quickly can you provide a quote?',
    answer: 'Very quickly! Text photos of your junk to (682) 393-7838 and we\'ll typically respond with a quote within minutes during business hours. This unique text-for-quote service makes getting an estimate faster and easier than ever.'
  },
  {
    question: 'Are you licensed and insured?',
    answer: 'Yes, Parker County Junk Pros is fully licensed and insured. Your property and belongings are protected when you work with us.'
  },
  {
    question: 'What happens to the junk after you haul it away?',
    answer: 'We prevent up to 70% of items from going to landfills through our eco-friendly disposal practices. Usable furniture and appliances are donated to local Weatherford charities. Materials are recycled whenever possible. Only unusable items go to proper disposal facilities.'
  },
  {
    question: 'Do you charge extra for heavy items or multiple floors?',
    answer: 'Our pricing is volume-based, but we include all labor in our quotes. Heavy items and stairs are factored into the price when you send us photos for a quote, so there are no surprise charges.'
  }
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Junk Removal <span className="text-red-600">FAQ</span> - Weatherford TX
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Common questions about furniture removal, appliance disposal, pricing, and junk hauling services near me
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="mb-4 bg-gray-50 rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full px-6 py-5 flex items-center justify-between text-left hover:bg-gray-100 transition-colors"
              >
                <h3 className="text-lg font-bold text-gray-900 pr-4">
                  {faq.question}
                </h3>
                {openIndex === index ? (
                  <ChevronUp className="w-6 h-6 text-red-600 flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-6 h-6 text-red-600 flex-shrink-0" />
                )}
              </button>
              {openIndex === index && (
                <div className="px-6 pb-5">
                  <p className="text-gray-700 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="text-lg text-gray-600 mb-6">
            Still have questions? We're here to help!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="tel:6823937838"
              className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-lg transition-all transform hover:scale-105"
            >
              Call (682) 393-7838
            </a>
            <a
              href="sms:6823937838"
              className="bg-gray-900 hover:bg-gray-800 text-white font-bold py-3 px-8 rounded-lg transition-all transform hover:scale-105"
            >
              Text Us
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
