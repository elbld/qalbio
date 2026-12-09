<?php
require __DIR__.'/../seo-data.php';
require __DIR__.'/meta.php';
header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: no-store');
$id=$_GET['id']??''; $row=null; $status=404;
if(qalbio_valid_id($id)){
    $data=qalbio_read('select=id,category_id,title,excerpt,content,image_url,gallery_images,language,type,seo_title,seo_description,published_at&status=eq.published&id=eq.'.rawurlencode($id).'&limit=1');
    if($data===null)$status=503; elseif(isset($data[0]['id'])){$row=$data[0];$status=200;}
}
http_response_code($status);
$html=file_get_contents(__DIR__.'/index.html');
if($row){
    $html=str_replace('<meta name="robots" content="noindex"><title>QALBIO | قراءة المقال</title>',qalbio_metadata($row,$id),$html);
    $html=str_replace('<h1 id="title"></h1>','<h1 id="title">'.qalbio_escape($row['title']).'</h1>',$html);
    $html=str_replace('</h1>','</h1><p class="qarticle-author" style="font-size:0.9rem;color:#42634b;margin:0 0 16px">إعداد المحتوى: <a href="/about.html" style="color:inherit">قلبيو (QALBIO)</a></p>',$html);
    $images=qalbio_images($row); $cover=$images[0]??'';
    if($cover)$html=str_replace('<img id="image" class="article-cover" hidden>','<img id="image" class="article-cover" src="'.qalbio_escape($cover).'" alt="'.qalbio_escape($row['title']).'" decoding="async">',$html);
    $content=(string)($row['content']??'');
    if(strpos($content,'QALBIO_RICH_V1:')===0){$content=substr($content,15);$content=preg_replace('~</(?:p|div|h[1-6]|li|blockquote)>|<br\s*/?>~i',"\n",$content);$content=html_entity_decode(strip_tags($content),ENT_QUOTES,'UTF-8');}
    $body='';foreach(preg_split('/\R+/u',$content)?:[] as $p)if(trim($p)!=='')$body.='<p>'.qalbio_escape($p).'</p>';
    $html=str_replace('<div id="body" class="rich-content"></div>','<div id="body" class="rich-content">'.$body.'</div>',$html);
    if(count($images)>1){$extra='<noscript>';foreach(array_slice($images,1) as $u)$extra.='<img loading="lazy" src="'.qalbio_escape($u).'" alt="'.qalbio_escape($row['title']).'">';$html=str_replace('</main>',$extra.'</noscript></main>',$html);}
    // QALBIO: server-rendered internal links; recommendations are optional.
    try {
        $base='select=id,title,image_url&status=eq.published&language=eq.'.rawurlencode($row['language']??'ar').'&id=neq.'.rawurlencode($id).'&order=published_at.desc,id.asc';
        $related=[]; $latest=[];
        if(qalbio_valid_id($row['category_id']??'')) {
            $related=qalbio_read($base.'&category_id=eq.'.rawurlencode($row['category_id']).'&limit=3') ?: [];
        }
        $seen=[$id=>true];
        $render=function($items,$heading) use (&$seen) {
            $cards=''; $count=0;
            foreach($items as $item) {
                $key=$item['id']??''; $title=trim((string)($item['title']??''));
                if(!qalbio_valid_id($key)||isset($seen[$key])||$title==='')continue;
                $seen[$key]=true;
                $url='/article/?id='.rawurlencode($key);
                $image=(string)($item['image_url']??'');
                $thumb=filter_var($image,FILTER_VALIDATE_URL)&&strtolower((string)parse_url($image,PHP_URL_SCHEME))==='https' ? '<img loading="lazy" decoding="async" src="'.qalbio_escape($image).'" alt="">' : '';
                $cards.='<a class="qrelated-card" href="'.qalbio_escape($url).'">'.$thumb.'<span>'.qalbio_escape($title).'</span></a>';
                if(++$count>=3)break;
            }
            return $cards ? '<section class="qrelated-section"><h2>'.qalbio_escape($heading).'</h2><div class="qrelated-grid">'.$cards.'</div></section>' : '';
        };
        $sections=$render($related,'مقالات ذات صلة');
        $latest=qalbio_read($base.'&limit=9') ?: [];
        $sections.=$render($latest,'أحدث المحتويات');
        if($sections) {
            $style='<style>.qrelated{max-width:822px;margin:0 auto 48px;padding:0 18px;color:#183b32;box-sizing:border-box}.qrelated-section{margin:28px 0}.qrelated-section h2{font-size:1.35rem;margin:0 0 16px}.qrelated-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.qrelated-card{display:flex;flex-direction:column;overflow:hidden;border:1px solid #ddd8c7;border-radius:12px;background:#fffdf7;color:inherit;text-decoration:none}.qrelated-card img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover}.qrelated-card span{padding:13px;line-height:1.65;font-weight:600}.qrelated-card:hover,.qrelated-card:focus-visible{border-color:#42634b;text-decoration:underline}@media(max-width:600px){.qrelated-grid{grid-template-columns:1fr}.qrelated-card{display:grid;grid-template-columns:108px 1fr;align-items:center}.qrelated-card img{height:100%;min-height:85px}.qrelated-card span:only-child{grid-column:1/-1}}</style>';
            $html=str_replace('</main><footer>','</main>'.$style.'<aside class="qrelated" aria-label="اكتشف المزيد">'.$sections.'</aside><footer>',$html);
        }
    } catch (Throwable $e) { error_log('QALBIO recommendations unavailable'); }
}else{header('X-Robots-Tag: noindex');if($status===503)header('Retry-After: 60');$html=str_replace('<h1 id="title"></h1>','<h1 id="title">المحتوى غير متاح</h1>',$html);}
echo $html;
