import { useEffect, useRef, useState } from 'react';
import { hasPostCoordinates, openSystemMap } from '../../utils/postLocation';
import { Button } from '../ui/button';
import { Modal } from '../ui/modal';

interface PostMapPreviewProps {
  open: boolean;
  onClose: () => void;
  label: string;
  latitude?: number | null;
  longitude?: number | null;
  tileUrl: string;
  attribution: string;
}

interface MapInstance {
  remove: () => void;
}

/** 动态定位地图预览：唯一展示接缝内的 Leaflet 弹层，关闭时销毁地图实例 */
export function PostMapPreview({
  open,
  onClose,
  label,
  latitude,
  longitude,
  tileUrl,
  attribution,
}: PostMapPreviewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapInstance | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!open || !hasPostCoordinates(latitude, longitude)) return;
    let disposed = false;
    let tileFailures = 0;

    const load = async () => {
      setStatus('loading');
      try {
        const [leaflet] = await Promise.all([
          import('leaflet'),
          import('leaflet/dist/leaflet.css'),
        ]);
        if (disposed || !containerRef.current) return;

        const point: [number, number] = [Number(latitude), Number(longitude)];
        const map = leaflet.map(containerRef.current).setView(point, 15);
        mapRef.current = map;
        const tiles = leaflet.tileLayer(tileUrl, { attribution, maxZoom: 19 });
        tiles.on('tileerror', () => {
          tileFailures += 1;
          if (tileFailures >= 3 && !disposed) setStatus('error');
        });
        tiles.on('tileload', () => {
          tileFailures = 0;
        });
        tiles.addTo(map);
        const popup = document.createElement('div');
        popup.textContent = label;
        leaflet.marker(point).addTo(map).bindPopup(popup).openPopup();
        setStatus('ready');
      } catch {
        if (!disposed) setStatus('error');
      }
    };
    void load();

    return () => {
      disposed = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [open, latitude, longitude, label, tileUrl, attribution, attempt]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="位置预览"
      size="lg"
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            onClick={() => openSystemMap({ latitude, longitude, label })}
          >
            在系统地图打开
          </Button>
          {status === 'error' ? (
            <Button type="button" variant="secondary" onClick={() => setAttempt((n) => n + 1)}>
              重试
            </Button>
          ) : null}
          <Button type="button" variant="secondary" onClick={onClose}>
            关闭预览
          </Button>
        </div>
      }
    >
      <div className="space-y-xs">
        {status === 'error' ? (
          <p role="alert" className="text-sm text-error-text">
            地图加载失败，可重试或在系统地图打开。
          </p>
        ) : null}
        <div
          ref={containerRef}
          aria-label={`位置地图：${label}`}
          className="h-80 w-full overflow-hidden rounded-md border border-border bg-muted"
        />
        {status === 'loading' ? (
          <p role="status" className="text-xs text-brown-muted">地图加载中…</p>
        ) : null}
      </div>
    </Modal>
  );
}
