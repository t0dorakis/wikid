# Tests WikiD and builds the static Linux program and the Windows program. npm/build.sh uses it.
FROM debian:trixie-slim
ARG BLOOD_VERSION=0.0.22
RUN apt-get update -qq \
  && apt-get install -y -qq curl ca-certificates clang lld llvm musl-dev mingw-w64-x86-64-dev git \
  && ln -s "$(ls /usr/lib/llvm-*/bin/lld-link)" /usr/local/bin/lld-link
RUN curl -fsSL "https://raw.githubusercontent.com/anomalyco/blood/v$BLOOD_VERSION/tools/install/install.sh" -o /tmp/install.sh \
  && sh /tmp/install.sh --version "$BLOOD_VERSION"
ENV PATH=/root/.blood/bin:/usr/local/bin:/usr/bin:/bin
COPY windows /opt/windows
RUN /opt/windows/libraries.sh /opt/windows/lib
ENV LIB=/opt/windows/lib
# The licenses of everything that ends up in a program.
RUN mkdir /licenses \
  && cp /root/.blood/default/LICENSE /licenses/blood.txt \
  && cp /root/.blood/default/THIRD-PARTY-NOTICES.md /licenses/blood-third-party.md \
  && cp /root/.blood/default/UNICODE-LICENSE.txt /licenses/unicode.txt \
  && cp /usr/share/doc/musl-dev/copyright /licenses/musl.txt \
  && cp /usr/share/doc/mingw-w64-x86-64-dev/copyright /licenses/mingw-w64.txt
WORKDIR /src
