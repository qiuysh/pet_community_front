import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { ICON_SIZE, iconStroke } from '../../styles/iconSize';
import { useSiteConfigStore } from '../../stores/siteConfigStore';
import {
  DEFAULT_MAP_ATTRIBUTION,
  DEFAULT_MAP_TILE_URL,
  hasPostCoordinates,
} from '../../utils/postLocation';
import { useToast } from '../toast';
import { PostMapPreview } from './postMapPreview';

interface PostLocationLinkProps {
  location?: string;
  latitude?: number | null;
  longitude?: number | null;
  className?: string;
}

/** 动态定位展示：详情与列表共用此接缝，有坐标时打开站内 Leaflet 预览 */
export function PostLocationLink({
  location,
  latitude,
  longitude,
  className = 'post-location',
}: PostLocationLinkProps) {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  const tileUrl = useSiteConfigStore((s) => s.mapTileUrl) || DEFAULT_MAP_TILE_URL;
  const attribution = useSiteConfigStore((s) => s.mapAttribution) || DEFAULT_MAP_ATTRIBUTION;

  if (!location) return null;

  const canOpenMap = hasPostCoordinates(latitude, longitude);

  return (
    <>
      <button
        type="button"
        className={`${className} text-left`}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!canOpenMap) {
            toast.info('暂无精确坐标，无法打开地图');
            return;
          }
          setOpen(true);
        }}
        aria-label={
          canOpenMap ? `在地图中查看位置：${location}` : `发布位置：${location}（暂无精确坐标）`
        }
      >
        <MapPin size={ICON_SIZE.inline} strokeWidth={iconStroke(ICON_SIZE.inline)} aria-hidden="true" />
        <span>{location}</span>
      </button>
      <PostMapPreview
        open={open}
        onClose={() => setOpen(false)}
        label={location}
        latitude={latitude}
        longitude={longitude}
        tileUrl={tileUrl}
        attribution={attribution}
      />
    </>
  );
}
