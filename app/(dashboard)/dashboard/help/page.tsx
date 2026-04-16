import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { 
  HelpCircle, 
  BookOpen, 
  MessageCircle, 
  Video,
  Mail,
  ExternalLink,
  Search,
} from 'lucide-react';

const faqs = [
  {
    question: 'How do I add a new driver to the system?',
    answer: 'Navigate to the Drivers page and click the "Add Driver" button. Fill in the required information including name, phone number, and optionally assign a vehicle. The driver will receive login credentials via email.',
  },
  {
    question: 'How does the AI route optimization work?',
    answer: 'Our AI analyzes multiple factors including traffic patterns, delivery windows, vehicle capacity, and driver locations to calculate the most efficient route. Go to the Routes page, select your driver and deliveries, then click "Optimize Route" to see the AI suggestions.',
  },
  {
    question: 'Can I track deliveries in real-time?',
    answer: 'Yes! The dashboard shows a live map with all active drivers and deliveries. You can click on any marker to see detailed information. Customers also receive tracking links via email or SMS.',
  },
  {
    question: 'How do I assign a delivery to a driver?',
    answer: 'You can assign deliveries in two ways: 1) Go to Deliveries page, click the menu on any pending delivery and select "Assign Driver", or 2) Use the Routes page to batch assign multiple deliveries with optimized routing.',
  },
  {
    question: 'What happens when a delivery fails?',
    answer: 'When a driver marks a delivery as failed, the system logs the reason and creates an alert. You can view failed deliveries in the Deliveries page filter and reschedule them for the next available driver.',
  },
  {
    question: 'How can I export analytics reports?',
    answer: 'On the Analytics page, select your date range and click the export button to download reports in CSV or PDF format. You can also schedule automatic weekly or monthly reports to be sent via email.',
  },
];

const resources = [
  {
    title: 'Getting Started Guide',
    description: 'Learn the basics of RouteIQ in 10 minutes',
    icon: BookOpen,
    link: '#',
  },
  {
    title: 'Video Tutorials',
    description: 'Step-by-step visual guides',
    icon: Video,
    link: '#',
  },
  {
    title: 'API Documentation',
    description: 'Integrate RouteIQ with your systems',
    icon: ExternalLink,
    link: '#',
  },
];

export default function HelpPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Help & Support</h1>
        <p className="text-muted-foreground mt-1">
          Find answers and get help with RouteIQ
        </p>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-10"
              placeholder="Search for help articles..."
            />
          </div>
        </CardContent>
      </Card>

      {/* Quick Resources */}
      <div className="grid gap-4 sm:grid-cols-3">
        {resources.map((resource) => (
          <Card key={resource.title} className="hover:border-primary/50 transition-colors cursor-pointer">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <resource.icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-medium">{resource.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {resource.description}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* FAQ */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-muted-foreground" />
            <CardTitle>Frequently Asked Questions</CardTitle>
          </div>
          <CardDescription>
            Quick answers to common questions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-left">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      {/* Contact Support */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-muted-foreground" />
            <CardTitle>Need More Help?</CardTitle>
          </div>
          <CardDescription>
            Our support team is here to assist you
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-4 rounded-lg border border-border p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-medium">Live Chat</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Chat with our support team in real-time
                </p>
                <Button size="sm" className="mt-3">
                  Start Chat
                </Button>
              </div>
            </div>
            <div className="flex items-start gap-4 rounded-lg border border-border p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-medium">Email Support</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Get a response within 24 hours
                </p>
                <Button size="sm" variant="outline" className="mt-3">
                  Send Email
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
