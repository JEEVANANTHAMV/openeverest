# OpenEverest API server with the Coolify-style UI embedded in the binary.
# The base image comes from the private registry, so no internet is needed to build.
ARG CERTS_IMAGE=127.0.0.1:5000/alpine:3.19
FROM ${CERTS_IMAGE} AS certs

FROM scratch
WORKDIR /
COPY --from=certs /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/ca-certificates.crt
COPY --chmod=0755 bin/everest-api /everest-api
EXPOSE 8030
USER 65532:65532
ENTRYPOINT ["/everest-api"]
