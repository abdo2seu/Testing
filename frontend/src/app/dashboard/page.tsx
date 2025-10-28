'use client';

import { useTranslations } from 'next-intl';
import { AppLayout } from '@/components/layout/app-layout';
import { KpiCard } from '@/components/dashboard/kpi-card';
import {
  TrendingUp,
  Gauge,
  AlertTriangle,
  Clock,
  Package
} from 'lucide-react';

export default function DashboardPage() {
  const t = useTranslations('dashboard');

  const kpis = [
    {
      title: t('forecastAccuracy'),
      value: '85.5%',
      trend: 2.3,
      icon: TrendingUp,
      link: '/forecasting/accuracy',
    },
    {
      title: t('wcUtilization'),
      value: '78.2%',
      trend: -1.5,
      icon: Gauge,
      link: '/capacity',
    },
    {
      title: t('shortages'),
      value: '12',
      trend: -3,
      icon: AlertTriangle,
      link: '/mrp/exceptions',
    },
    {
      title: t('lateOrders'),
      value: '8',
      trend: 1,
      icon: Clock,
      link: '/scheduling',
    },
    {
      title: t('inventoryAging'),
      value: '2.3M SAR',
      trend: -0.5,
      icon: Package,
      link: '/inventory/aging',
    },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('title')}</h1>
          <p className="text-muted-foreground">{t('subtitle')}</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {kpis.map((kpi) => (
            <KpiCard key={kpi.title} {...kpi} />
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
