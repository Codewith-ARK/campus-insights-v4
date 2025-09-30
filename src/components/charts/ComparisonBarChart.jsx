'use client';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from 'recharts';

const chartConfig = {
    item1: { color: "hsl(var(--chart-1))" },
    item2: { color: "hsl(var(--chart-2))" },
};

export function ComparisonBarChart({ data, keys }) {
    if (!keys || keys.length < 2) return null;

    return (
        <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis domain={[0, 5]} />
                    <Tooltip
                        contentStyle={{
                            background: "hsl(var(--background))",
                            borderColor: "hsl(var(--border))"
                        }}
                    />
                    <Legend />
                    <Bar dataKey={keys[0]} fill={chartConfig.item1.color} radius={[4, 4, 0, 0]} />
                    <Bar dataKey={keys[1]} fill={chartConfig.item2.color} radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
