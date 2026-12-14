import fs from 'node:fs/promises';
import {build} from 'esbuild';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import * as cheerio from 'cheerio';
await build({entryPoints:['scripts/yeobaek-source.jsx'],outfile:'.yeobaek-component.cjs',bundle:true,platform:'node',format:'cjs',jsx:'automatic',external:['react','react-dom']});
const compiled=await import('../.yeobaek-component.cjs');
const Showing=compiled.default.default||compiled.default;
const $=cheerio.load(renderToStaticMarkup(React.createElement(Showing)),null,false);
$('link[rel="preload"]').remove();
$('[data-node-id="455:6034"]').append('<video class="story-film" src="./media/Organza_perfume_no_logo.mp4" autoplay muted loop playsinline preload="metadata" aria-label="여백의 향 오간자 캠페인 표지"></video>');
const root=$('[data-node-id="377:1888"]');root.attr('class','yeobaek-canvas');
$('[data-node-id="377:4334"]').append('<video class="story-film" src="./media/perfume_edited.mp4" autoplay muted loop playsinline preload="metadata" aria-label="여백의 향 캠페인 표지"></video>');
$('[data-node-id="385:5230"],[data-node-id="398:5312"]').each((i,el)=>$(el).replaceWith('<div class="identity-motion" data-logo-motion="'+i+'" role="img" aria-label="논픽션 여백의 향 모션 로고"></div>'));
for(const [node,name]of [['431:5524','perfume_1_clean.mp4'],['431:5522','perfume_2_clean.mp4'],['431:5523','perfume_3_clean.mp4']]){
 $('[data-node-id="'+node+'"]').append('<video class="story-film" src="./media/'+name+'" autoplay muted loop playsinline preload="none" aria-label="향수 제품 시연 무음 영상"></video>');
}
for(const [node,name,label]of [['489:6133','yeobaek-web-demo.mp4','여백의 향 웹사이트 시연'],['494:6142','yeobaek-mobile-demo.mp4','여백의 향 모바일 웹사이트 시연']]){
 $('[data-node-id="'+node+'"]').append('<video class="story-film" src="./media/'+name+'" autoplay muted loop playsinline preload="metadata" aria-label="'+label+'"></video>');
}
$('img').each((i,el)=>{if(!$(el).attr('alt'))$(el).attr('alt','');$(el).attr('decoding','async');});
const {optimizeMarkup}=await import('./yeobaek-optimize-markup.mjs');
const content=await optimizeMarkup($.html());
const page='<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>여백의 향 — 캠페인 쇼잉</title><link rel="stylesheet" href="./showing.css?v=competitor-keywords-1"></head><body>'+content+'<script src="./showing.js?v=competitor-keywords-1"></script></body></html>';
await fs.writeFile('assets/yeobaek/detail.html',page);
await fs.mkdir('yeobaek',{recursive:true});await fs.writeFile('yeobaek/index.html',page.replaceAll('./media/','../assets/yeobaek/media/').replaceAll('./optimized/','../assets/yeobaek/optimized/').replaceAll('./showing.','../assets/yeobaek/showing.'));
console.log('BUILT_STATIC_SHOWING '+JSON.stringify({bytes:Buffer.byteLength(page),images:$('img').length,motions:$('[data-logo-motion]').length,videos:$('video').length}));
