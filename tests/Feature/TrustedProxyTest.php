<?php

namespace Tests\Feature;

use Tests\TestCase;

class TrustedProxyTest extends TestCase
{
    public function test_links_use_https_when_the_platform_proxy_terminates_tls(): void
    {
        $this->get('/login', ['X-Forwarded-Proto' => 'https', 'X-Forwarded-Host' => 'vetcare-demo.up.railway.app', 'X-Forwarded-Port' => '443'])
            ->assertOk();

        $this->assertSame('https://vetcare-demo.up.railway.app/password/forgot', url('/password/forgot'));
    }
}
