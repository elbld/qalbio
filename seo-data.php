<?php
// Public read-only API; never use a service-role key here.
function qalbio_read($query) {
    $url = 'https://zuvacdzcqvtbtyvzipvj.supabase.co/rest/v1/qalbio_content?'.$query;
    $headers = ['apikey: sb_publishable_me8FU5WMOeoAmo4snu9DrQ_FClKvFf5','Accept: application/json'];
    $raw=false; $code=0;
    if (function_exists('curl_init')) {
        $ch=curl_init($url); curl_setopt_array($ch,[CURLOPT_RETURNTRANSFER=>true,CURLOPT_HTTPHEADER=>$headers,CURLOPT_CONNECTTIMEOUT=>4,CURLOPT_TIMEOUT=>8,CURLOPT_FOLLOWLOCATION=>false]);
        $raw=curl_exec($ch); $code=curl_getinfo($ch,CURLINFO_HTTP_CODE); curl_close($ch);
    } elseif (ini_get('allow_url_fopen')) {
        $raw=@file_get_contents($url,false,stream_context_create(['http'=>['header'=>implode("\r\n",$headers),'timeout'=>8,'follow_location'=>0,'ignore_errors'=>true]]));
        if (isset($http_response_header[0]) && preg_match('/\s(\d{3})\s/',$http_response_header[0],$m)) $code=(int)$m[1];
    }
    $data=is_string($raw)?json_decode($raw,true):null;
    return $code===200 && is_array($data) ? $data : null;
}
function qalbio_image($url) { return is_string($url) && filter_var($url,FILTER_VALIDATE_URL) && strtolower((string)parse_url($url,PHP_URL_SCHEME))==='https' ? $url : ''; }
function qalbio_images($row) {
    $urls=[$row['image_url']??'']; foreach (($row['gallery_images']??[]) as $g) if(is_array($g)) $urls[]=$g['url']??'';
    return array_values(array_unique(array_filter(array_map('qalbio_image',$urls))));
}
function qalbio_url($id) { return 'https://qalbio.com/article/?id='.rawurlencode($id); }
