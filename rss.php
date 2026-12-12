<?php
require __DIR__.'/seo-data.php';
require __DIR__.'/article/meta.php';

$rows = qalbio_read('select=id,title,excerpt,image_url,published_at&status=eq.published&language=eq.ar&type=eq.article&image_url=not.is.null&order=published_at.desc.nullslast,id.desc&limit=30');

if (!is_array($rows)) {
    http_response_code(503);
    header('Retry-After: 60');
    exit;
}

header('Content-Type: application/rss+xml; charset=UTF-8');
header('Cache-Control: public, max-age=300');

function rss_xml($s) {
    return htmlspecialchars((string)$s, ENT_QUOTES | ENT_XML1 | ENT_SUBSTITUTE, 'UTF-8');
}

echo '<?xml version="1.0" encoding="UTF-8"?>';
echo '<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:atom="http://www.w3.org/2005/Atom">';
echo '<channel>';
echo '<title>QALBIO</title>';
echo '<link>https://qalbio.com/</link>';
echo '<description>QALBIO Arabic Family Magazine</description>';
echo '<language>ar</language>';
echo '<atom:link href="https://qalbio.com/rss.xml" rel="self" type="application/rss+xml"/>';

foreach ($rows as $r) {
    if (!qalbio_valid_id($r['id'] ?? '')) continue;

    $images = qalbio_images($r);
    $image = $images[0] ?? '';

    if (!$image || !filter_var($image, FILTER_VALIDATE_URL) || parse_url($image, PHP_URL_SCHEME) !== 'https') continue;

    $date = strtotime($r['published_at'] ?? '');
    if ($date === false || $date > time()) continue;

    $link = qalbio_url($r['id']);

    echo '<item>';
    echo '<title>'.rss_xml($r['title'] ?? '').'</title>';
    echo '<link>'.rss_xml($link).'</link>';
    echo '<guid isPermaLink="true">'.rss_xml($link).'</guid>';
    echo '<description>'.rss_xml(strip_tags($r['excerpt'] ?? '')).'</description>';
    echo '<pubDate>'.gmdate(DATE_RSS, $date).'</pubDate>';
    echo '<media:content url="'.rss_xml($image).'" medium="image"/>';
    echo '<media:thumbnail url="'.rss_xml($image).'"/>';
    echo '</item>';
}

echo '</channel></rss>';