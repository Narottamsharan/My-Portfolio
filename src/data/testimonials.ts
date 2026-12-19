import { Testimonial } from '@/src/types';

// The section stays hidden while this list is empty. Everything in the list is published, so
// only add a quote once the client has confirmed it in writing.
//
// Waiting for confirmation:
//   Nadavi Loans, Client Team, Financial Services:
//     He helped simplify the message and made the final videos feel clearer and more polished for our audience.
//   Techstars Weekend, Event Organizer, Startup Event:
//     He handled the pressure of event content well and kept the edit moving without losing the important moments.
//   Kriti Priya, Personal Brand Creator, Personal Brand:
//     The edits felt more intentional and professional, with better rhythm and a stronger presentation for my content.
//
// Shape: { id: 'nadavi-loans', name: '', role: '', company: '', testimonial: '' }
export const TESTIMONIALS: Testimonial[] = [];
