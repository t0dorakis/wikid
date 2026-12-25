# Tests WikiD and builds a static Linux program. npm/build.sh uses it.
FROM debian:trixie-slim
ARG BLOOD_VERSION=0.0.22
RUN apt-get update -qq && apt-get install -y -qq curl ca-certificates clang lld musl-dev git
RUN curl -fsSL "https://raw.githubusercontent.com/anomalyco/blood/v$BLOOD_VERSION/tools/install/install.sh" -o /tmp/install.sh \
  && sh /tmp/install.sh --version "$BLOOD_VERSION"
ENV PATH=/root/.blood/bin:/usr/local/bin:/usr/bin:/bin
WORKDIR /src
