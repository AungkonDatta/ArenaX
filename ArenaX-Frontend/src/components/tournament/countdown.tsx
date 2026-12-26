'use client';

import { useEffect, useState } from 'react';

function parts(target: number) {
  const diff = Math.max(0, target - Date.now());
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    mins: Math.floor((diff % 3600000) / 60000),
    over: diff === 0,
  };
}

export function Countdown({ deadline }: { deadline: string }) {
  const target = new Date(deadline).getTime();
  const [value, setValue] = useState<ReturnType<typeof parts> | null>(null);

  useEffect(() => {
    setValue(parts(target));
    const timer = setInterval(() => setValue(parts(target)), 30000);
    return () => clearInterval(timer);
  }, [target]);

  const items = [
    { label: 'Days', value: value?.days },
    { label: 'Hours', value: value?.hours },
    { label: 'Mins', value: value?.mins },
  ];

  return (
    <div>
      <p className="text-sm font-medium text-amber">
        {value === null ? 'Calculating time left…' : value.over ? 'Registration deadline has passed' : `Closes in ${value.days} days ${value.hours} hours`}
      </p>
      <div className="mt-5 grid grid-cols-3 gap-3">
        {items.map((item) => (
          <div key={item.label} className="rounded-xl border border-line bg-bg2 py-3 text-center">
            <p className="text-[30px] font-black leading-none">{item.value === undefined ? '--' : String(item.value).padStart(2, '0')}</p>
            <p className="mt-2 text-xs font-medium text-muted">{item.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
