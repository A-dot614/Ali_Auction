<?php

namespace App\Http\Middleware;

final class TrustedProxyList
{
    /**
     * Parse a comma-separated TRUSTED_PROXIES value into explicit IPs/CIDRs.
     * Wildcards, catch-all CIDRs and invalid entries are ignored so a bad
     * configuration can never result in every client being trusted.
     *
     * @return list<string>
     */
    public static function parse(?string $configured): array
    {
        if ($configured === null || trim($configured) === '') {
            return [];
        }

        $proxies = [];

        foreach (explode(',', $configured) as $value) {
            $candidate = trim($value);

            if ($candidate === '' || $candidate === '*') {
                continue;
            }

            if (self::isUnspecifiedAddress($candidate)) {
                continue;
            }

            if (filter_var($candidate, FILTER_VALIDATE_IP) !== false) {
                $proxies[] = $candidate;

                continue;
            }

            if (! str_contains($candidate, '/')) {
                continue;
            }

            [$address, $prefix] = array_pad(explode('/', $candidate, 2), 2, '');
            $address = trim($address);
            $prefix = trim($prefix);

            if (filter_var($address, FILTER_VALIDATE_IP) === false || ! ctype_digit($prefix)) {
                continue;
            }

            $isIpv6 = filter_var($address, FILTER_VALIDATE_IP, FILTER_FLAG_IPV6) !== false;
            $prefixLength = (int) $prefix;

            // Every /0 range trusts all clients, so it is rejected as well.
            if ($prefixLength === 0 || $prefixLength > ($isIpv6 ? 128 : 32)) {
                continue;
            }

            $proxies[] = $address.'/'.$prefix;
        }

        return array_values(array_unique($proxies));
    }

    private static function isUnspecifiedAddress(string $candidate): bool
    {
        return in_array($candidate, ['0.0.0.0', '::'], true);
    }
}
