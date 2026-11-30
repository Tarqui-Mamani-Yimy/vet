<?php

namespace Tests\Feature;

use App\Mail\PasswordResetLinkMail;
use Illuminate\Support\Facades\Mail;
use Symfony\Component\HttpClient\MockHttpClient;
use Symfony\Component\HttpClient\Response\MockResponse;
use Symfony\Component\Mailer\Bridge\Brevo\Transport\BrevoApiTransport;
use Tests\TestCase;

class BrevoMailerTest extends TestCase
{
    public function test_brevo_mailer_uses_the_brevo_api_transport_with_the_configured_key(): void
    {
        config(['services.brevo.key' => 'test-brevo-key']);

        $transport = Mail::mailer('brevo')->getSymfonyTransport();

        $this->assertInstanceOf(BrevoApiTransport::class, $transport);
        $this->assertSame('brevo+api://api.brevo.com', (string) $transport);
    }

    public function test_password_reset_link_is_sent_through_brevo_api_with_the_api_key_header(): void
    {
        config(['services.brevo.key' => 'test-brevo-key', 'mail.from.address' => 'clinic@example.test']);
        $requests = [];
        $this->app->instance('brevo.http_client', new MockHttpClient(function (string $method, string $url, array $options) use (&$requests): MockResponse {
            $requests[] = ['method' => $method, 'url' => $url, 'headers' => $options['headers']];

            return new MockResponse('{"messageId":"<id@brevo>"}', ['http_code' => 201]);
        }));

        Mail::mailer('brevo')->to('owner@example.test')->send(new PasswordResetLinkMail('http://localhost/password/reset/1/'.str_repeat('a', 64)));

        $this->assertCount(1, $requests);
        $this->assertSame('POST', $requests[0]['method']);
        $this->assertSame('https://api.brevo.com/v3/smtp/email', $requests[0]['url']);
        $this->assertContains('api-key: test-brevo-key', $requests[0]['headers']);
    }
}
