<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>{{ config('app.name', 'AliAuction.ca') }} — API &amp; Platform</title>
        <style>
            :root {
                --ink: #0b0b0c;
                --ink-soft: #161618;
                --forest: #d9480f;
                --brass: #facc15;
                --brass-soft: #fef9c3;
                --cream: #fffcf5;
                --cream-200: #f5e8cc;
            }
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body {
                min-height: 100vh;
                display: grid;
                place-items: center;
                padding: 24px;
                background:
                    radial-gradient(900px 500px at 85% -10%, rgba(250, 204, 21, 0.14), transparent 60%),
                    radial-gradient(800px 450px at -10% 15%, rgba(249, 115, 22, 0.11), transparent 55%),
                    var(--cream);
                color: var(--ink);
                font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
                -webkit-font-smoothing: antialiased;
            }
            .card {
                width: 100%;
                max-width: 720px;
                background: #ffffff;
                border: 1px solid var(--cream-200);
                border-radius: 26px;
                overflow: hidden;
                box-shadow: 0 24px 60px -30px rgba(11, 11, 12, 0.28);
            }
            .hero {
                background: var(--ink);
                color: var(--cream);
                padding: 36px 36px 32px;
                border-bottom: 1px solid var(--ink-soft);
                position: relative;
            }
            .eyebrow {
                display: inline-flex;
                align-items: center;
                gap: 10px;
                font-size: 11px;
                font-weight: 700;
                letter-spacing: 0.2em;
                text-transform: uppercase;
                color: var(--brass);
            }
            .eyebrow::before {
                content: "";
                width: 24px;
                height: 1px;
                background: var(--brass);
            }
            h1 {
                margin-top: 14px;
                font-family: Georgia, "Times New Roman", serif;
                font-size: 36px;
                font-weight: 600;
                letter-spacing: -0.02em;
                line-height: 1.1;
            }
            h1 span { color: var(--brass); }
            .subtitle {
                margin-top: 10px;
                font-size: 14px;
                line-height: 1.6;
                color: rgba(253, 251, 246, 0.72);
                max-width: 540px;
            }
            .body { padding: 28px 36px 34px; }
            .grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
                gap: 14px;
            }
            .tile {
                border: 1px solid var(--cream-200);
                background: var(--cream);
                border-radius: 16px;
                padding: 16px;
            }
            .tile-label {
                font-size: 10px;
                font-weight: 700;
                letter-spacing: 0.16em;
                text-transform: uppercase;
                color: rgba(39, 39, 42, 0.6);
            }
            .tile-value {
                margin-top: 6px;
                font-family: Georgia, serif;
                font-size: 18px;
                font-weight: 600;
                color: var(--ink);
            }
            .actions {
                margin-top: 24px;
                display: flex;
                flex-wrap: wrap;
                gap: 12px;
            }
            .btn {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                min-height: 44px;
                padding: 0 20px;
                border-radius: 12px;
                font-size: 14px;
                font-weight: 600;
                text-decoration: none;
                transition: transform 0.15s ease, background-color 0.15s ease;
            }
            .btn-primary {
                background: var(--forest);
                color: var(--cream);
            }
            .btn-primary:hover { background: var(--ink-soft); }
            .btn-outline {
                border: 1px solid var(--cream-200);
                background: #ffffff;
                color: var(--ink);
            }
            .btn-outline:hover { border-color: var(--brass); }
            .footer {
                margin-top: 22px;
                padding-top: 16px;
                border-top: 1px solid var(--cream-200);
                display: flex;
                justify-content: space-between;
                flex-wrap: wrap;
                gap: 8px;
                font-size: 12px;
                color: rgba(39, 39, 42, 0.6);
            }
            @media (max-width: 560px) {
                .hero, .body { padding: 24px; }
                h1 { font-size: 28px; }
            }
        </style>
    </head>
    <body>
        <main class="card">
            <header class="hero">
                <p class="eyebrow">Canadian Online Auction Platform</p>
                <h1>AliAuction<span>.ca</span> API</h1>
                <p class="subtitle">
                    Core marketplace REST engine powering real-time bidding, verified Canadian sellers,
                    CAD escrow-style checkout, orders, disputes and the Flutter mobile client.
                </p>
            </header>
            <section class="body">
                <div class="grid">
                    <div class="tile">
                        <p class="tile-label">API Prefix</p>
                        <p class="tile-value">/api/v1</p>
                    </div>
                    <div class="tile">
                        <p class="tile-label">Currency</p>
                        <p class="tile-value">CAD Native</p>
                    </div>
                    <div class="tile">
                        <p class="tile-label">Service Status</p>
                        <p class="tile-value">Operational</p>
                    </div>
                </div>
                <div class="actions">
                    <a href="{{ url('/up') }}" class="btn btn-primary">Health Check (/up)</a>
                    <a href="{{ url('/api/v1/categories') }}" class="btn btn-outline">Browse Categories JSON</a>
                </div>
                <div class="footer">
                    <span>Laravel {{ app()->version() }} · PHP {{ PHP_VERSION }}</span>
                    <span>Proudly Canadian · Est. 2026</span>
                </div>
            </section>
        </main>
    </body>
</html>
