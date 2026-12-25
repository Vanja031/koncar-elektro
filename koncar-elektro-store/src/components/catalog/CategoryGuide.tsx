import { ChevronDown } from 'lucide-react';
import type { CategoryContent } from '@/data/categoryContent';

/**
 * Category text and FAQ under the listing. Native <details>, so every answer is
 * in the HTML and opens without JavaScript.
 */
export const CategoryGuide = ({ heading, intro, faq }: CategoryContent) => (
  <section className="border-t border-border bg-white">
    <div className="container py-10 lg:py-12 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
      <div>
        <h2 className="section-heading mb-5">{heading}</h2>
        <p className="text-sm md:text-base text-foreground/90 leading-relaxed">{intro}</p>
      </div>
      <div className="divide-y divide-border border border-border rounded-lg px-4">
        {faq.map((item, index) => (
          <details key={item.question} open={index === 0} className="group">
            <summary className="flex items-center justify-between gap-3 py-3.5 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
              <h3 className="text-sm md:text-base font-semibold text-foreground">{item.question}</h3>
              <ChevronDown
                className="w-4 h-4 text-primary shrink-0 transition-transform group-open:rotate-180"
                aria-hidden
              />
            </summary>
            <p className="text-sm text-muted-foreground leading-relaxed pb-4 pr-6">{item.answer}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);
