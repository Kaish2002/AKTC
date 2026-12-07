import type {CricHeroesLive} from './cricheroes-types';
import type {CricketLineups} from './cricket-lineups';
import type {CricketState} from './cricket';
import type {Event,Category} from './data';
export type Notice={id:string;title:string;body:string;pinned:boolean;published_at:string};
export type Match={id:string;event_id?:string|null;sport:string;category:Category;team_a:string;team_b:string;stage:string|null;starts_at:string|null;venue:string|null;score_summary:string|null;match_status:'upcoming'|'live'|'completed';published:boolean;cricket_state?:CricketState|null;cricket_lineups?:CricketLineups|null;updated_at?:string;cricheroes?:CricHeroesLive|null};
export type Result={id:string;sport:string;category:Category;title:string;winner:string;runner_up:string|null;summary:string|null;published:boolean};
export type GalleryAsset={id:string;caption:string;sport:string|null;category:Category|null;image_path:string;event_day:number|null;published:boolean};
export type PublicContent={events:Event[];announcements:Notice[];matches:Match[];results:Result[];gallery:GalleryAsset[];source:'database'|'local'|'fallback'};
