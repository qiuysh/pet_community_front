import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DEFAULT_MAP_ATTRIBUTION, DEFAULT_MAP_TILE_URL } from '../../utils/postLocation';
import { useSiteConfigStore } from '../../stores/siteConfigStore';
import { ToastProvider } from '../toast';
import { PostLocationLink } from './postLocationLink';

const { removeMock, leafletMock } = vi.hoisted(() => {
  const removeMock = vi.fn();
  const mapInstance = { setView: vi.fn().mockReturnThis(), remove: removeMock };
  const popup = { openPopup: vi.fn() };
  const markerLayer = { bindPopup: vi.fn(() => popup) };
  const markerObject = { addTo: vi.fn(() => markerLayer) };
  const tileLayer = { on: vi.fn().mockReturnThis(), addTo: vi.fn() };
  const leafletMock = {
    map: vi.fn(() => mapInstance),
    tileLayer: vi.fn(() => tileLayer),
    marker: vi.fn(() => markerObject),
  };
  return { removeMock, leafletMock };
});

vi.mock('leaflet', () => ({ default: leafletMock, ...leafletMock }));
vi.mock('leaflet/dist/leaflet.css', () => ({}));

const renderWith = (ui: React.ReactNode) => render(<ToastProvider>{ui}</ToastProvider>);

describe('PostLocationLink 地图预览', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    useSiteConfigStore.setState({
      mapTileUrl: DEFAULT_MAP_TILE_URL,
      mapAttribution: DEFAULT_MAP_ATTRIBUTION,
    });
  });

  it('有坐标时点击地点打开站内地图预览', async () => {
    renderWith(<PostLocationLink location="滨江宠物公园" latitude={31.2} longitude={121.5} />);
    fireEvent.click(screen.getByRole('button', { name: '在地图中查看位置：滨江宠物公园' }));

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    await waitFor(() => expect(leafletMock.map).toHaveBeenCalledTimes(1));
    expect(leafletMock.tileLayer).toHaveBeenCalledWith(DEFAULT_MAP_TILE_URL, expect.objectContaining({
      attribution: DEFAULT_MAP_ATTRIBUTION,
    }));
    expect(screen.getByLabelText('位置地图：滨江宠物公园')).toBeInTheDocument();
  });

  it('无坐标时提示且不打开弹层', async () => {
    renderWith(<PostLocationLink location="某处" />);
    fireEvent.click(screen.getByRole('button', { name: /暂无精确坐标/ }));

    expect(await screen.findByText('暂无精确坐标，无法打开地图')).toBeInTheDocument();
    expect(leafletMock.map).not.toHaveBeenCalled();
  });

  it('无地点文案时不渲染入口', () => {
    const { container } = renderWith(<PostLocationLink latitude={31.2} longitude={121.5} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('列表卡片内点击位置不触发卡片跳转', async () => {
    const onCardClick = vi.fn();
    renderWith(
      <div onClick={onCardClick}>
        <PostLocationLink location="西湖边" latitude={30.2} longitude={120.1} />
      </div>,
    );
    fireEvent.click(screen.getByRole('button', { name: '在地图中查看位置：西湖边' }));

    expect(onCardClick).not.toHaveBeenCalled();
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });

  it('关闭弹层时销毁地图实例', async () => {
    renderWith(<PostLocationLink location="西湖边" latitude={30.2} longitude={120.1} />);
    fireEvent.click(screen.getByRole('button', { name: '在地图中查看位置：西湖边' }));
    await screen.findByRole('dialog');
    await waitFor(() => expect(leafletMock.map).toHaveBeenCalledTimes(1));

    fireEvent.click(screen.getByRole('button', { name: '关闭预览' }));
    await waitFor(() => expect(removeMock).toHaveBeenCalledTimes(1));
  });

  it('地图库加载失败时提示可重试', async () => {
    leafletMock.map.mockImplementationOnce(() => {
      throw new Error('leaflet unavailable');
    });
    renderWith(<PostLocationLink location="西湖边" latitude={30.2} longitude={120.1} />);
    fireEvent.click(screen.getByRole('button', { name: '在地图中查看位置：西湖边' }));

    expect(await screen.findByText('地图加载失败，可重试或在系统地图打开。')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '重试' })).toBeInTheDocument();
  });
});
