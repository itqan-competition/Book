"use client";

import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export function BookingTrendChart({
  data,
  locale,
}: {
  data: { date: string; count: number }[];
  locale: string;
}) {
  const formatted = data.map((d) => ({
    ...d,
    label: new Date(d.date).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", {
      month: "short",
      day: "numeric",
    }),
  }));

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={formatted} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0E5C56" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#0E5C56" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#17181C11" />
          <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="#E8623D" />
          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="#E8623D" />
          <Tooltip contentStyle={{ borderRadius: 12, borderColor: "#17181C22", fontSize: 13 }} />
          <Area type="monotone" dataKey="count" stroke="#0E5C56" strokeWidth={2} fill="url(#trendFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
