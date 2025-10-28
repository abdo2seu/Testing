'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface KpiCardProps {
  title: string;
  value: string;
  trend: number;
  icon: LucideIcon;
  link: string;
}

export function KpiCard({ title, value, trend, icon: Icon, link }: KpiCardProps) {
  const isPositive = trend > 0;

  return (
    <Link href={link}>
      <motion.div
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      >
        <Card className="cursor-pointer transition-shadow hover:shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            <Icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{value}</div>
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              {isPositive ? (
                <TrendingUp className="h-3 w-3 text-green-500" />
              ) : (
                <TrendingDown className="h-3 w-3 text-red-500" />
              )}
              <span
                className={cn(
                  'font-medium',
                  isPositive ? 'text-green-500' : 'text-red-500'
                )}
              >
                {Math.abs(trend)}%
              </span>
              <span>vs last period</span>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </Link>
  );
}
