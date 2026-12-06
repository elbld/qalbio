<?php
require __DIR__.'/seo-data.php';
require __DIR__.'/article/meta.php';
header('Content-Type: application/xml; charset=UTF-8');
$rows=[];
for($offset=0;$offset<50000;$offset+=500){
    $batch=qalbio_read('select=id,image_url,gallery_images,published_at&status=eq.published&language=eq.ar&order=id.asc&limit=500&offset='.$offset);
    if($batch===null){http_response_code(503);header('Retry-After: 60');exit;}
    $rows=array_merge($rows,$batch); if(count($batch)<500)break;
}
header('Cache-Control: public, max-age=300');
function xml($s){return htmlspecialchars($s,ENT_QUOTES|ENT_XML1,'UTF-8');}
echo '<?xml version="1.0" encoding="UTF-8"?>'."\n".'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">';
foreach(['','cards/','privacy.html','about.html','terms.html','contact.html','articles/family.html','articles/parents.html','articles/celebrations.html','articles/life.html','articles/culture.html','articles/love.html','articles/faith.html'] as $p)echo '<url><loc>'.xml('https://qalbio.com/'.$p).'</loc></url>';
foreach($rows as $r){if(!qalbio_valid_id($r['id']??''))continue;echo '<url><loc>'.xml(qalbio_url($r['id'])).'</loc>';if(!empty($r['published_at'])&&strtotime($r['published_at'])!==false)echo '<lastmod>'.gmdate('Y-m-d',strtotime($r['published_at'])).'</lastmod>';foreach(qalbio_images($r) as $u)echo '<image:image><image:loc>'.xml($u).'</image:loc></image:image>';echo '</url>';}
echo '</urlset>';
