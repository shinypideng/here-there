// 50 个国家/地区数据
// lastfm: Last.fm geo.gettoptracks 接受的国家名
// itunes: iTunes Search API 的国家代码

export interface Country {
  code: string;       // ISO 3166-1 alpha-2
  name: string;       // English name (for Last.fm)
  nameCN: string;     // 中文名
  lat: number;
  lng: number;
  flag: string;       // emoji flag
  lastfm: string;     // Last.fm country name
  itunes: string;     // iTunes country code
}

export const COUNTRIES: Country[] = [
  { code:'US', name:'United States', nameCN:'美国', lat:38, lng:-97, flag:'🇺🇸', lastfm:'United States', itunes:'us' },
  { code:'GB', name:'United Kingdom', nameCN:'英国', lat:55, lng:-3, flag:'🇬🇧', lastfm:'United Kingdom', itunes:'gb' },
  { code:'JP', name:'Japan', nameCN:'日本', lat:36, lng:138, flag:'🇯🇵', lastfm:'Japan', itunes:'jp' },
  { code:'KR', name:'South Korea', nameCN:'韩国', lat:37, lng:127, flag:'🇰🇷', lastfm:'Korea, Republic of', itunes:'kr' },
  { code:'CN', name:'China', nameCN:'中国', lat:35, lng:105, flag:'🇨🇳', lastfm:'China', itunes:'cn' },
  { code:'TW', name:'Taiwan', nameCN:'台湾', lat:24, lng:121, flag:'🇹🇼', lastfm:'Taiwan', itunes:'tw' },
  { code:'HK', name:'Hong Kong', nameCN:'香港', lat:22, lng:114, flag:'🇭🇰', lastfm:'Hong Kong', itunes:'hk' },
  { code:'DE', name:'Germany', nameCN:'德国', lat:51, lng:10, flag:'🇩🇪', lastfm:'Germany', itunes:'de' },
  { code:'FR', name:'France', nameCN:'法国', lat:46, lng:2, flag:'🇫🇷', lastfm:'France', itunes:'fr' },
  { code:'BR', name:'Brazil', nameCN:'巴西', lat:-14, lng:-51, flag:'🇧🇷', lastfm:'Brazil', itunes:'br' },
  { code:'IN', name:'India', nameCN:'印度', lat:20, lng:78, flag:'🇮🇳', lastfm:'India', itunes:'in' },
  { code:'AU', name:'Australia', nameCN:'澳大利亚', lat:-25, lng:135, flag:'🇦🇺', lastfm:'Australia', itunes:'au' },
  { code:'CA', name:'Canada', nameCN:'加拿大', lat:56, lng:-106, flag:'🇨🇦', lastfm:'Canada', itunes:'ca' },
  { code:'MX', name:'Mexico', nameCN:'墨西哥', lat:23, lng:-102, flag:'🇲🇽', lastfm:'Mexico', itunes:'mx' },
  { code:'SE', name:'Sweden', nameCN:'瑞典', lat:62, lng:15, flag:'🇸🇪', lastfm:'Sweden', itunes:'se' },
  { code:'NO', name:'Norway', nameCN:'挪威', lat:62, lng:10, flag:'🇳🇴', lastfm:'Norway', itunes:'no' },
  { code:'NZ', name:'New Zealand', nameCN:'新西兰', lat:-42, lng:173, flag:'🇳🇿', lastfm:'New Zealand', itunes:'nz' },
  { code:'ZA', name:'South Africa', nameCN:'南非', lat:-30, lng:25, flag:'🇿🇦', lastfm:'South Africa', itunes:'za' },
  { code:'AR', name:'Argentina', nameCN:'阿根廷', lat:-38, lng:-63, flag:'🇦🇷', lastfm:'Argentina', itunes:'ar' },
  { code:'IT', name:'Italy', nameCN:'意大利', lat:42, lng:12, flag:'🇮🇹', lastfm:'Italy', itunes:'it' },
  { code:'ES', name:'Spain', nameCN:'西班牙', lat:40, lng:-3, flag:'🇪🇸', lastfm:'Spain', itunes:'es' },
  { code:'NL', name:'Netherlands', nameCN:'荷兰', lat:52, lng:5, flag:'🇳🇱', lastfm:'Netherlands', itunes:'nl' },
  { code:'RU', name:'Russia', nameCN:'俄罗斯', lat:60, lng:40, flag:'🇷🇺', lastfm:'Russian Federation', itunes:'ru' },
  { code:'SG', name:'Singapore', nameCN:'新加坡', lat:1.3, lng:103.8, flag:'🇸🇬', lastfm:'Singapore', itunes:'sg' },
  { code:'MY', name:'Malaysia', nameCN:'马来西亚', lat:4, lng:102, flag:'🇲🇾', lastfm:'Malaysia', itunes:'my' },
  { code:'TH', name:'Thailand', nameCN:'泰国', lat:15, lng:101, flag:'🇹🇭', lastfm:'Thailand', itunes:'th' },
  { code:'VN', name:'Vietnam', nameCN:'越南', lat:16, lng:108, flag:'🇻🇳', lastfm:'Viet Nam', itunes:'vn' },
  { code:'PH', name:'Philippines', nameCN:'菲律宾', lat:13, lng:122, flag:'🇵🇭', lastfm:'Philippines', itunes:'ph' },
  { code:'ID', name:'Indonesia', nameCN:'印度尼西亚', lat:-5, lng:120, flag:'🇮🇩', lastfm:'Indonesia', itunes:'id' },
  { code:'AE', name:'UAE', nameCN:'阿联酋', lat:24, lng:54, flag:'🇦🇪', lastfm:'United Arab Emirates', itunes:'ae' },
  { code:'SA', name:'Saudi Arabia', nameCN:'沙特', lat:24, lng:45, flag:'🇸🇦', lastfm:'Saudi Arabia', itunes:'sa' },
  { code:'CH', name:'Switzerland', nameCN:'瑞士', lat:47, lng:8, flag:'🇨🇭', lastfm:'Switzerland', itunes:'ch' },
  { code:'AT', name:'Austria', nameCN:'奥地利', lat:48, lng:14, flag:'🇦🇹', lastfm:'Austria', itunes:'at' },
  { code:'BE', name:'Belgium', nameCN:'比利时', lat:51, lng:4, flag:'🇧🇪', lastfm:'Belgium', itunes:'be' },
  { code:'DK', name:'Denmark', nameCN:'丹麦', lat:56, lng:10, flag:'🇩🇰', lastfm:'Denmark', itunes:'dk' },
  { code:'FI', name:'Finland', nameCN:'芬兰', lat:61, lng:26, flag:'🇫🇮', lastfm:'Finland', itunes:'fi' },
  { code:'IE', name:'Ireland', nameCN:'爱尔兰', lat:53, lng:-8, flag:'🇮🇪', lastfm:'Ireland', itunes:'ie' },
  { code:'IL', name:'Israel', nameCN:'以色列', lat:31, lng:35, flag:'🇮🇱', lastfm:'Israel', itunes:'il' },
  { code:'TR', name:'Turkey', nameCN:'土耳其', lat:39, lng:35, flag:'🇹🇷', lastfm:'Turkey', itunes:'tr' },
  { code:'PL', name:'Poland', nameCN:'波兰', lat:52, lng:20, flag:'🇵🇱', lastfm:'Poland', itunes:'pl' },
  { code:'PT', name:'Portugal', nameCN:'葡萄牙', lat:40, lng:-8, flag:'🇵🇹', lastfm:'Portugal', itunes:'pt' },
  { code:'GR', name:'Greece', nameCN:'希腊', lat:39, lng:22, flag:'🇬🇷', lastfm:'Greece', itunes:'gr' },
  { code:'CL', name:'Chile', nameCN:'智利', lat:-36, lng:-71, flag:'🇨🇱', lastfm:'Chile', itunes:'cl' },
  { code:'CO', name:'Colombia', nameCN:'哥伦比亚', lat:4, lng:-72, flag:'🇨🇴', lastfm:'Colombia', itunes:'co' },
  { code:'PE', name:'Peru', nameCN:'秘鲁', lat:-10, lng:-76, flag:'🇵🇪', lastfm:'Peru', itunes:'pe' },
  { code:'EG', name:'Egypt', nameCN:'埃及', lat:27, lng:30, flag:'🇪🇬', lastfm:'Egypt', itunes:'eg' },
  { code:'NG', name:'Nigeria', nameCN:'尼日利亚', lat:10, lng:8, flag:'🇳🇬', lastfm:'Nigeria', itunes:'ng' },
  { code:'KE', name:'Kenya', nameCN:'肯尼亚', lat:-1, lng:38, flag:'🇰🇪', lastfm:'Kenya', itunes:'ke' },
  { code:'RO', name:'Romania', nameCN:'罗马尼亚', lat:46, lng:25, flag:'🇷🇴', lastfm:'Romania', itunes:'ro' },
  { code:'CZ', name:'Czech Republic', nameCN:'捷克', lat:50, lng:15, flag:'🇨🇿', lastfm:'Czech Republic', itunes:'cz' },
  { code:'HU', name:'Hungary', nameCN:'匈牙利', lat:47, lng:19, flag:'🇭🇺', lastfm:'Hungary', itunes:'hu' },
];

export const COUNTRY_MAP: Record<string, Country> = Object.fromEntries(
  COUNTRIES.map(c => [c.code, c])
);
