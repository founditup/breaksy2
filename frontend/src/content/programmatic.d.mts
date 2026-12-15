export type DraftPost = {
  slug:string; title:string; topic:string; format:string; keyword:string; excerpt:string;
  answer:string; sections:{heading:string;body:string}[]; readMinutes:number; wordCount:number;
  sources:{title:string;url:string}[]; relatedSlugs:string[]; createdAt:string;
  status:string; author:string; disclosure:string; reviewedBy?:string; reviewedAt?:string;
  quality:Record<string,boolean>;
};
export const contentDate:string;
export const topics:{id:string;name:string;keyword:string;cue:string;action:string;question:string;support:string;source:string}[];
export const contexts:string[][];
export const formats:string[];
export const keywordTargets:{keyword:string;topic:string;context:string;intent:string;volume:null}[];
export const programmaticPosts:DraftPost[];
export function canPublish(post:DraftPost):boolean;
export function articleMarkdown(post:DraftPost):string;
