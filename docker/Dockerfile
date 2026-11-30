FROM php:8.5-cli-bookworm

ARG COMPOSER_VERSION=2.8.4
ARG EXTENSION_INSTALLER_VERSION=2.7.6

ENV DEBIAN_FRONTEND=noninteractive \
    COMPOSER_ALLOW_SUPERUSER=1

# Install system libraries and the php-extension-installer helper, which uses
# prebuilt packages where available and is significantly faster than compiling.
RUN apt-get update && apt-get install -y --no-install-recommends \
        git \
        unzip \
        zip \
        curl \
    && curl -fsSL \
        "https://github.com/mlocati/docker-php-extension-installer/releases/download/${EXTENSION_INSTALLER_VERSION}/install-php-extensions" \
        -o /usr/local/bin/install-php-extensions \
    && chmod +x /usr/local/bin/install-php-extensions \
    && install-php-extensions \
        pdo_pgsql \
        pgsql \
        bcmath \
        gd \
        intl \
        mbstring \
        zip \
        exif \
        pcntl \
        redis \
    && curl -sS https://getcomposer.org/installer \
        | php -- --version="${COMPOSER_VERSION}" --install-dir=/usr/local/bin --filename=composer \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /var/www/html

COPY --chown=www-data:www-data backend/ /var/www/html/

RUN composer install \
        --no-interaction \
        --no-progress \
        --prefer-dist \
        --optimize-autoloader \
    && chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache

COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

USER www-data

EXPOSE 8000

ENTRYPOINT ["entrypoint.sh"]
# `--no-reload` makes Artisan forward every environment variable to the PHP
# server child process; otherwise Docker's DB/CACHE/REDIS overrides are dropped.
CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000", "--no-reload"]
