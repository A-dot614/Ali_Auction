<?php

namespace Tests\Feature;

use App\Http\Middleware\TrustedProxyList;
use Tests\TestCase;

class TrustedProxyConfigurationTest extends TestCase
{
    public function test_empty_and_broad_proxy_configuration_trusts_nothing(): void
    {
        $this->assertSame([], TrustedProxyList::parse(null));
        $this->assertSame([], TrustedProxyList::parse(''));
        $this->assertSame([], TrustedProxyList::parse('*, 0.0.0.0/0, ::/0, not-an-ip'));
    }

    public function test_explicit_ips_and_cidrs_are_parsed_and_deduplicated(): void
    {
        $proxies = TrustedProxyList::parse(
            ' 10.0.0.0/8, 192.168.1.10, *, bad-value, 10.0.0.0/8, 2001:db8::/32 , , ',
        );

        $this->assertSame([
            '10.0.0.0/8',
            '192.168.1.10',
            '2001:db8::/32',
        ], $proxies);
    }

    public function test_forwarded_header_cannot_spoof_client_ip_without_trusted_proxies(): void
    {
        $response = $this->withHeader('X-Forwarded-For', '203.0.113.77')
            ->get('/up')
            ->assertOk();

        $this->assertNotSame('203.0.113.77', $this->app['request']->ip());
        $this->assertStringNotContainsString('203.0.113.77', $response->getContent());
    }
}
