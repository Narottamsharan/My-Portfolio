export interface Service {
  title: string;
  description: string;
  icon: string;
  turnaround?: string;
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  duration?: string;
  description: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  testimonial: string;
  /** Only quotes the client really gave are shown. Set to true once confirmed. */
  verified: boolean;
}
