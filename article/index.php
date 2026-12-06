<?php
require __DIR__.'/../seo-data.php';
require __DIR__.'/meta.php';
header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: no-store');
$id=$_GET['id']??''; $row=null; $status=404;
if(qalbio_valid_id($id)){
    $data=qalbio_read('select=id,title,excerpt,content,image_url,gallery_images,language,type,seo_title,seo_description,published_at&status=eq.published&id=eq.'.rawurlencode($id).'&limit=1');
    if($data===null)$status=503; elseif(isset($data[0]['id'])){$row=$data[0];$status=200;}
}
http_response_code($status);
$html=file_get_contents(__DIR__.'/index.html');
if($row){
    $html=str_replace('<meta name="robots" content="noindex"><title>QALBIO | قراءة المقال</title>',qalbio_metadata($row,$id),$html);
    $html=str_replace('<h1 id="title"></h1>','<h1 id="title">'.qalbio_escape($row['title']).'</h1>',$html);
    $images=qalbio_images($row); $cover=$images[0]??'';
    if($cover)$html=str_replace('<img id="image" class="article-cover" hidden>','<img id="image" class="article-cover" src="'.qalbio_escape($cover).'" alt="'.qalbio_escape($row['title']).'" decoding="async">',$html);
    $content=(string)($row['content']??'');
    if(strpos($content,'QALBIO_RICH_V1:')===0){$content=substr($content,15);$content=preg_replace('~</(?:p|div|h[1-6]|li|blockquote)>|<br\s*/?>~i',"\n",$content);$content=html_entity_decode(strip_tags($content),ENT_QUOTES,'UTF-8');}
    $body='';foreach(preg_split('/\R+/u',$content)?:[] as $p)if(trim($p)!=='')$body.='<p>'.qalbio_escape($p).'</p>';
    $html=str_replace('<div id="body" class="rich-content"></div>','<div id="body" class="rich-content">'.$body.'</div>',$html);
    if(count($images)>1){$extra='<noscript>';foreach(array_slice($images,1) as $u)$extra.='<img loading="lazy" src="'.qalbio_escape($u).'" alt="'.qalbio_escape($row['title']).'">';$html=str_replace('</main>',$extra.'</noscript></main>',$html);}
}else{header('X-Robots-Tag: noindex');if($status===503)header('Retry-After: 60');$html=str_replace('<h1 id="title"></h1>','<h1 id="title">المحتوى غير متاح</h1>',$html);}
echo $html;
