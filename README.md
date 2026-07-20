# deno-cui-sample

A sample CUI application built with Deno.

## Compile the app

Compile the app into a standalone executable:

```shell
deno compile \
  --output app \
  --allow-read \
  --allow-env \
  main.ts
```

## Run the app

```shell
./app --help
```

## Generate a configuration

The `--init` option outputs a YAML configuration template:

```shell
./app --init
```