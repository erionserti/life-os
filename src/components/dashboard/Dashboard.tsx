'use client';

import { Suspense, useMemo } from 'react';
import { ResponsiveGridLayout, useContainerWidth, verticalCompactor } from 'react-grid-layout';
import { useLayoutStore } from '@/stores/useLayoutStore';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { WIDGET_REGISTRY } from './WidgetRegistry';
import { WidgetCard } from './WidgetCard';

function WidgetSkeleton() {
  return (
    <div className="flex h-full flex-col gap-3 p-4">
      <div className="skeleton h-4 w-1/3" />
      <div className="skeleton h-3 w-2/3" />
      <div className="skeleton h-3 w-1/2" />
    </div>
  );
}

export default function Dashboard() {
  const { width, containerRef } = useContainerWidth({ initialWidth: 1280 });
  const { layouts, updateLayouts } = useLayoutStore();
  const visibleWidgets = useSettingsStore((s) => s.visibleWidgets);

  const widgets = useMemo(
    () => visibleWidgets.filter((id) => WIDGET_REGISTRY[id]),
    [visibleWidgets]
  );

  return (
    <div ref={containerRef}>
      {width > 0 && (
        <ResponsiveGridLayout
          className="layout"
          width={width}
          layouts={layouts}
          breakpoints={{ lg: 1280, md: 768, sm: 0 }}
          cols={{ lg: 12, md: 8, sm: 4 }}
          rowHeight={80}
          margin={[16, 16]}
          containerPadding={[16, 16]}
          compactor={verticalCompactor}
          dragConfig={{ enabled: true, bounded: false, handle: '.widget-drag-handle', threshold: 3 }}
          resizeConfig={{ enabled: true, handles: ['se'] }}
          onLayoutChange={(_layout, allLayouts) => updateLayouts(allLayouts)}
        >
          {widgets.map((widgetId) => {
            const registration = WIDGET_REGISTRY[widgetId];
            const WidgetComponent = registration.component;
            return (
              <div key={widgetId}>
                <WidgetCard meta={registration.meta}>
                  <Suspense fallback={<WidgetSkeleton />}>
                    <WidgetComponent />
                  </Suspense>
                </WidgetCard>
              </div>
            );
          })}
        </ResponsiveGridLayout>
      )}
    </div>
  );
}
