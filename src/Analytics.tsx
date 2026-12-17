import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Pie,
  PieChart,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "./components/ui/chart";
import { Card } from "./components/ui/card";
import { Button } from "./components/ui/button";
import { useReducedMotion } from "motion/react";
import { SlidingNumber } from "@animate-ui/react/primitives/texts/sliding-number";
import { statuses, money, type Booking } from "./bookings";
import { useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "./components/ui/tabs";
const colors = [
  "#115947",
  "#7aaba1",
  "#cea459",
  "#40759a",
  "#604776",
  "#b9614f",
];
const config = {
  estimated: { label: "Estimated", color: "#115947" },
  confirmed: { label: "Confirmed", color: "#ce994c" },
};
type Props = {
  rows: Booking[];
  trend: { date: string; estimated: number; confirmed: number }[];
  select: (s: string) => void;
  interval: string;
  metrics: string[][];
};
export function Analytics({ rows, trend, select, interval, metrics }: Props) {
  const reduced = useReducedMotion();
  const [series, setSeries] = useState("both");
  const breakdown = statuses.map((name, i) => ({
    name,
    value: rows.filter((x) => x.status === name).length,
    fill: colors[i],
  }));
  return (
    <>
      <div className="kpi-grid">
        {metrics.map(([label, value, detail, target]) => {
          const amount = Number(value.replace(/[$,]/g, ""));
          return (
            <Card className="bg-white shadow-none p-0" key={label}>
              <button
                className="text-left p-4 md:p-5 hover:bg-[#f5faf7] h-full"
                onClick={() => select(target)}
              >
                <span className="text-sm font-medium">{label}</span>
                <strong className="flex my-2 text-[clamp(21px,2.1vw,32px)] tracking-tight leading-tight break-all">
                  {reduced || !Number.isInteger(amount) || amount > 999999 ? (
                    value
                  ) : (
                    <>
                      {value.startsWith("$") ? "$" : ""}
                      <SlidingNumber
                        initiallyStable
                        number={amount}
                        thousandSeparator=","
                      />
                    </>
                  )}
                </strong>
                <span className="text-xs text-[#63716b]">{detail}</span>
              </button>
            </Card>
          );
        })}
      </div>
      <div className="plots">
        <Card className="paper gap-3 ring-0">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <h2>Revenue by trip date</h2>
            <Tabs value={series} onValueChange={setSeries}>
              <TabsList aria-label="Revenue series" className="bg-[#eef3ef]">
                {["both", "estimated", "confirmed"].map((s) => (
                  <TabsTrigger
                    key={s}
                    className="capitalize text-xs data-[state=active]:bg-white"
                    value={s}
                  >
                    {s}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
          <p className="text-xs text-[#61726b]">
            {interval} · Priced trips only, excluding cancellations
          </p>
          {trend.length ? (
            <ChartContainer
              config={config}
              className="aspect-auto w-full h-[215px]"
            >
              <BarChart
                accessibilityLayer
                data={trend}
                margin={{ top: 12, left: 0, right: 8 }}
              >
                <CartesianGrid vertical={false} stroke="#e3ebe6" />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tickMargin={9}
                  minTickGap={12}
                />
                <YAxis
                  width={53}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(n) =>
                    n >= 1000 ? "$" + (n / 1000).toFixed(1) + "k" : "$" + n
                  }
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      className="bg-white border-[#dfe7df] text-[#124636]"
                      formatter={(v, k) => (
                        <span>
                          {config[k as keyof typeof config].label} ·{" "}
                          {money(Number(v))}
                        </span>
                      )}
                    />
                  }
                />
                {Object.keys(config)
                  .filter((key) => series === "both" || series === key)
                  .map((key) => (
                    <Bar
                      key={key}
                      dataKey={key}
                      fill={"var(--color-" + key + ")"}
                      radius={[5, 5, 0, 0]}
                      maxBarSize={50}
                      isAnimationActive={!reduced}
                    />
                  ))}
              </BarChart>
            </ChartContainer>
          ) : (
            <p className="my-auto">No active trips in this range.</p>
          )}
          <div className="flex gap-5 text-xs">
            {Object.entries(config).map(([k, v]) => (
              <span key={k} className="flex items-center gap-2">
                <i
                  className="size-2.5 rounded-sm"
                  style={{ background: v.color }}
                />
                {v.label}
              </span>
            ))}
          </div>
        </Card>
        <Card className="paper gap-3 ring-0">
          <h2>Booking status</h2>
          <p className="text-xs text-[#61726b]">
            Select a status to open the matching bookings.
          </p>
          <div className="status-grid">
            <div className="relative">
              {rows.length > 0 && (
                <ChartContainer
                  className="aspect-square w-full"
                  config={{ value: { label: "Bookings" } }}
                >
                  <PieChart>
                    <Pie
                      data={breakdown.filter((d) => d.value)}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="73%"
                      outerRadius="98%"
                      strokeWidth={2}
                      isAnimationActive={!reduced}
                      onClick={(item) => item.name && select(item.name)}
                      className="cursor-pointer"
                    />
                  </PieChart>
                </ChartContainer>
              )}
              <strong className="absolute inset-0 grid place-items-center text-2xl pointer-events-none">
                {rows.length}
              </strong>
            </div>
            <div>
              {breakdown.map((d) => (
                <Button
                  key={d.name}
                  variant="ghost"
                  onClick={() => select(d.name)}
                  className="w-full justify-start px-2 text-[13px] hover:bg-[#f1f5f2]"
                >
                  <i
                    className="size-2 rounded-full"
                    style={{ background: d.fill }}
                  />
                  {d.name}
                  <b className="ml-auto">{d.value}</b>
                </Button>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
