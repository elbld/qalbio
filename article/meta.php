<?php
function qalbio_escape($value) { return htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function qalbio_valid_id($id) { return is_string($id) && preg_match('/\A[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\z/i', $id); }
function qalbio_metadata(array $row, string $id): string {
    $title = trim((string)($row['seo_title'] ?: ($row['title'] ?? ''))) ?: 'QALBIO';
    $description = trim(strip_tags((string)($row['seo_description'] ?: ($row['excerpt'] ?? ''))));
    if ($description === '') $description = 'اقرأ المقال على قلبيو — من القلب إلى القلب.';
    $image = (string)($row['image_url'] ?? '');
    if (!filter_var($image, FILTER_VALIDATE_URL) || strtolower((string)parse_url($image, PHP_URL_SCHEME)) !== 'https') $image = 'https://qalbio.com/royal/share-default.jpg';
    $url = 'https://qalbio.com/article/?id=' . rawurlencode($id);
    $tags = '<title>'.qalbio_escape($title).'</title>' . "\n";
    $tags .= '<link rel="canonical" href="'.qalbio_escape($url).'">' . "\n";
    $tags .= '<meta name="description" content="'.qalbio_escape($description).'">' . "\n";
    foreach (['og:type'=>'article','og:site_name'=>'QALBIO','og:title'=>$title,'og:description'=>$description,'og:url'=>$url,'og:image'=>$image,'og:image:alt'=>$title] as $k=>$v) $tags .= '<meta property="'.$k.'" content="'.qalbio_escape($v).'">' . "\n";
    foreach (['twitter:card'=>'summary_large_image','twitter:title'=>$title,'twitter:description'=>$description,'twitter:image'=>$image] as $k=>$v) $tags .= '<meta name="'.$k.'" content="'.qalbio_escape($v).'">' . "\n";
    $tags .= '<meta name="robots" content="index,follow,max-image-preview:large">' . "\n";
    $schema=['@context'=>'https://schema.org','@type'=>in_array($row['type']??'', ['card','prayer'],true)?'CreativeWork':'Article','headline'=>$row['title']??$title,'description'=>$description,'url'=>$url,'mainEntityOfPage'=>$url,'inLanguage'=>$row['language']??'ar','publisher'=>['@type'=>'Organization','name'=>'QALBIO','url'=>'https://qalbio.com/']];
    $schema['author']=['@type'=>'Organization','name'=>'QALBIO','url'=>'https://qalbio.com/about.html'];
    $images=qalbio_images($row);if($images)$schema['image']=$images;
    if(!empty($row['published_at']))$schema['datePublished']=$row['published_at'];
    $tags .= '<script type="application/ld+json">'.json_encode($schema,JSON_UNESCAPED_UNICODE|JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT).'</script>';
    return $tags;
}
