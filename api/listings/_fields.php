<?php
// Shared validation for optional listing detail fields.
// Returns ['ok' => bool, 'error' => string, 'fields' => array(column => value)]
// Only keys present in $input are returned in 'fields'.
function listing_detail_fields(array $input): array {
    $out = [];

    if (array_key_exists('room_type', $input)) {
        $v = $input['room_type'];
        if ($v === null || $v === '') { $out['room_type'] = null; }
        elseif (in_array($v, ['solo', 'shared'], true)) { $out['room_type'] = $v; }
        else { return ['ok' => false, 'error' => 'Check room_type']; }
    }

    if (array_key_exists('deposit', $input)) {
        $v = $input['deposit'];
        if ($v === null || $v === '') { $out['deposit'] = null; }
        elseif (is_numeric($v) && (float)$v >= 0) { $out['deposit'] = (float)$v; }
        else { return ['ok' => false, 'error' => 'Check deposit']; }
    }

    foreach (['water_included', 'electricity_included', 'wifi', 'private_cr', 'cooking_allowed'] as $f) {
        if (!array_key_exists($f, $input)) continue;
        $v = $input[$f];
        if ($v === null || $v === '') { $out[$f] = null; }
        elseif (in_array($v, [0, 1, '0', '1', true, false], true)) { $out[$f] = (int)(bool)$v; }
        else { return ['ok' => false, 'error' => "Check $f"]; }
    }

    if (array_key_exists('curfew_time', $input)) {
        $v = trim((string)($input['curfew_time'] ?? ''));
        if ($v === '') { $out['curfew_time'] = null; }
        elseif (preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $v)) { $out['curfew_time'] = $v; }
        else { return ['ok' => false, 'error' => 'Check curfew_time (HH:MM)']; }
    }

    if (array_key_exists('visitor_policy', $input)) {
        $v = trim((string)$input['visitor_policy']);
        if ($v === '') { $out['visitor_policy'] = null; }
        elseif (mb_strlen($v) <= 255) { $out['visitor_policy'] = $v; }
        else { return ['ok' => false, 'error' => 'Check visitor_policy (max 255 chars)']; }
    }

    if (array_key_exists('address', $input)) {
        $v = trim((string)$input['address']);
        if ($v === '') { $out['address'] = null; }
        elseif (mb_strlen($v) <= 255) { $out['address'] = $v; }
        else { return ['ok' => false, 'error' => 'Check address (max 255 chars)']; }
    }

    if (array_key_exists('contact_number', $input)) {
        $v = trim((string)$input['contact_number']);
        if ($v === '') { $out['contact_number'] = null; }
        elseif (preg_match('/^[0-9+\-() ]{7,20}$/', $v)) { $out['contact_number'] = $v; }
        else { return ['ok' => false, 'error' => 'Check contact_number']; }
    }

    if (array_key_exists('contact_consent', $input)) {
        $v = $input['contact_consent'];
        if (in_array($v, [0, 1, '0', '1', true, false], true)) { $out['contact_consent'] = (int)(bool)$v; }
        else { return ['ok' => false, 'error' => 'Check contact_consent']; }
    }

    return ['ok' => true, 'error' => '', 'fields' => $out];
}
