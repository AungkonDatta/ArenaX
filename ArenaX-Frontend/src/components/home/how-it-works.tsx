import { Check, Flag, Trophy, Users } from 'lucide-react';

const steps = [
  { icon: Users, title: 'Build your team', text: 'Sign up, create a team and add your players.' },
  { icon: Flag, title: 'Register for a slot', text: 'The captain registers the team before the deadline.' },
  { icon: Check, title: 'Get approved', text: 'The organizer approves you and you get an email.' },
  { icon: Trophy, title: 'Play and climb', text: 'Results move you up the bracket and the table.' },
];

export function HowItWorks() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {steps.map((step, index) => (
        <div key={step.title} className="relative rounded-2xl border border-line bg-surface p-5">
          <span className="absolute right-5 top-4 text-2xl font-black text-surface3">0{index + 1}</span>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary2">
            <step.icon className="h-5 w-5" />
          </span>
          <p className="mt-4 text-base font-bold">{step.title}</p>
          <p className="mt-1 text-[13px] leading-5 text-muted">{step.text}</p>
        </div>
      ))}
    </div>
  );
}
