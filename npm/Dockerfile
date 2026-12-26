# Tests WikiD and builds the static Linux program and the Windows program. npm/build.sh uses it.
FROM debian:trixie-slim@sha256:faa19aad47c2bab02ff384beff2e98af8a452d6a089015a639b502e123d48979
RUN apt-get update -qq \
  && apt-get install -y -qq --no-install-recommends curl ca-certificates git clang lld llvm musl-dev mingw-w64-x86-64-dev nodejs \
  && ln -s "$(ls /usr/lib/llvm-*/bin/lld-link)" /usr/local/bin/lld-link \
  && rm -rf /var/lib/apt/lists/*
COPY install-blood.sh /opt/
RUN /opt/install-blood.sh
ENV PATH=/root/.blood/bin:/usr/local/bin:/usr/bin:/bin
COPY windows /opt/windows
RUN /opt/windows/libraries.sh /opt/windows/lib
ENV LIB=/opt/windows/lib
# The licenses of the C libraries that end up in a program.
RUN mkdir /licenses \
  && cp /usr/share/doc/musl-dev/copyright /licenses/musl.txt \
  && cp /usr/share/doc/mingw-w64-x86-64-dev/copyright /licenses/mingw-w64.txt
WORKDIR /src
