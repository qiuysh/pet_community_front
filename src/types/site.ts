/** 站点公开配置：后台「站点配置 → 网站配置」维护，前台标题/Logo/页脚消费 */
export interface SiteConfig {
  siteName: string;
  siteLogo: string;
  siteDescription: string;
  siteICP: string;
  /** 动态定位地图瓦片地址（缺省由站点配置回退 OSM） */
  mapTileUrl?: string;
  /** 瓦片署名，随地图展示 */
  mapAttribution?: string;
}
