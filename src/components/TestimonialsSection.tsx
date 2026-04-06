import React from 'react';
import { Card } from './ui/card';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Star } from 'lucide-react';

const testimonials = [
  {
    name: 'Sarah Johnson',
    role: 'Marketing Director',
    company: 'TechStart Inc.',
    avatar: 'SJ',
    rating: 5,
    quote: 'DataInsight helped us identify $50K in wasted ad spend within minutes. The insights were incredibly actionable.'
  },
  {
    name: 'Michael Chen',
    role: 'Data Analyst',
    company: 'Growth Co.',
    avatar: 'MC',
    rating: 5,
    quote: 'Finally, a tool that turns raw CSV data into strategic recommendations. Saved us weeks of manual analysis.'
  },
  {
    name: 'Emily Rodriguez',
    role: 'CEO',
    company: 'Local Business',
    avatar: 'ER',
    rating: 5,
    quote: 'As a small business owner, I don\'t have time for complex analytics. This tool gives me everything I need in one report.'
  }
];

export function TestimonialsSection() {
  return (
    <section className="py-16 px-4 bg-muted/20">
      <div className="container mx-auto max-w-6xl">
        <h2 className="text-3xl text-center mb-12">Trusted by 1,000+ businesses</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="p-6">
              <div className="flex items-center space-x-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              
              <blockquote className="text-muted-foreground mb-4">
                "{testimonial.quote}"
              </blockquote>
              
              <div className="flex items-center space-x-3">
                <Avatar>
                  <AvatarFallback>{testimonial.avatar}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-medium">{testimonial.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {testimonial.role}, {testimonial.company}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}