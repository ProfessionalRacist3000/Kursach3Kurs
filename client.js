var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server/generated/prisma/client.ts
import * as path from "node:path";
import { fileURLToPath } from "node:url";

// server/generated/prisma/internal/class.ts
import * as runtime from "@prisma/client/runtime/client";
var config = {
  "previewFeatures": [],
  "clientVersion": "7.10.1",
  "engineVersion": "d1b3f377ca835d73fd50954a5e22128b9ebdd6b8",
  "activeProvider": "postgresql",
  "inlineSchema": 'generator client {\n  provider            = "prisma-client"\n  output              = "../server/generated/prisma"\n  moduleFormat        = "esm"\n  importFileExtension = "ts"\n}\n\ndatasource db {\n  provider = "postgresql"\n}\n\nenum Role {\n  user\n  admin\n}\n\nenum OrderStatus {\n  new\n  confirmed\n  shipped\n  completed\n  cancelled\n}\n\nenum EmailStatus {\n  pending\n  sending\n  sent\n  failed\n}\n\nmodel User {\n  id           String   @id @default(uuid()) @db.Uuid\n  email        String   @unique @db.VarChar(254)\n  name         String   @db.VarChar(80)\n  role         Role     @default(user)\n  passwordHash String\n  tokenVersion Int      @default(0)\n  createdAt    DateTime @default(now())\n  orders       Order[]\n}\n\nmodel Category {\n  id       String    @id @default(uuid()) @db.Uuid\n  name     String    @unique @db.VarChar(80)\n  slug     String    @unique @db.VarChar(80)\n  products Product[]\n}\n\nmodel Product {\n  id          String      @id @default(uuid()) @db.Uuid\n  name        String      @db.VarChar(120)\n  slug        String      @unique @db.VarChar(120)\n  description String      @db.VarChar(3000)\n  price       Int\n  stock       Int         @default(0)\n  sizes       Json\n  image       String\n  featured    Boolean     @default(false)\n  categoryId  String      @db.Uuid\n  category    Category    @relation(fields: [categoryId], references: [id], onDelete: Restrict)\n  createdAt   DateTime    @default(now())\n  updatedAt   DateTime    @updatedAt\n  orderItems  OrderItem[]\n\n  @@index([categoryId, createdAt])\n}\n\nmodel Order {\n  id               String      @id @default(uuid()) @db.Uuid\n  userId           String      @db.Uuid\n  user             User        @relation(fields: [userId], references: [id], onDelete: Restrict)\n  idempotencyKey   String      @db.Uuid\n  requestHash      String      @db.Char(64)\n  status           OrderStatus @default(new)\n  total            Int\n  customerName     String      @db.VarChar(80)\n  email            String      @db.VarChar(254)\n  phone            String      @db.VarChar(30)\n  address          String      @db.VarChar(500)\n  note             String      @default("") @db.VarChar(1000)\n  emailStatus      EmailStatus @default(pending)\n  emailAttempts    Int         @default(0)\n  emailNextAttempt DateTime    @default(now())\n  emailLockedAt    DateTime?\n  emailSentAt      DateTime?\n  smsNextAttempt   DateTime?\n  smsAttempts      Int         @default(0)\n  createdAt        DateTime    @default(now())\n  updatedAt        DateTime    @updatedAt\n  items            OrderItem[]\n\n  @@unique([userId, idempotencyKey])\n  @@index([userId, createdAt])\n  @@index([emailStatus, emailNextAttempt])\n  @@index([smsNextAttempt])\n}\n\nmodel OrderItem {\n  id        String  @id @default(uuid()) @db.Uuid\n  orderId   String  @db.Uuid\n  productId String  @db.Uuid\n  order     Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)\n  product   Product @relation(fields: [productId], references: [id], onDelete: Restrict)\n  name      String\n  size      String  @db.VarChar(20)\n  quantity  Int\n  price     Int\n\n  @@unique([orderId, productId, size])\n  @@index([productId])\n}\n',
  "runtimeDataModel": {
    "models": {},
    "enums": {},
    "types": {}
  },
  "parameterizationSchema": {
    "strings": [],
    "graph": ""
  }
};
config.runtimeDataModel = JSON.parse('{"models":{"User":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"email","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"role","kind":"enum","type":"Role"},{"name":"passwordHash","kind":"scalar","type":"String"},{"name":"tokenVersion","kind":"scalar","type":"Int"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"orders","kind":"object","type":"Order","relationName":"OrderToUser"}],"dbName":null,"schema":null},"Category":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"slug","kind":"scalar","type":"String"},{"name":"products","kind":"object","type":"Product","relationName":"CategoryToProduct"}],"dbName":null,"schema":null},"Product":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"slug","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"price","kind":"scalar","type":"Int"},{"name":"stock","kind":"scalar","type":"Int"},{"name":"sizes","kind":"scalar","type":"Json"},{"name":"image","kind":"scalar","type":"String"},{"name":"featured","kind":"scalar","type":"Boolean"},{"name":"categoryId","kind":"scalar","type":"String"},{"name":"category","kind":"object","type":"Category","relationName":"CategoryToProduct"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"orderItems","kind":"object","type":"OrderItem","relationName":"OrderItemToProduct"}],"dbName":null,"schema":null},"Order":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"user","kind":"object","type":"User","relationName":"OrderToUser"},{"name":"idempotencyKey","kind":"scalar","type":"String"},{"name":"requestHash","kind":"scalar","type":"String"},{"name":"status","kind":"enum","type":"OrderStatus"},{"name":"total","kind":"scalar","type":"Int"},{"name":"customerName","kind":"scalar","type":"String"},{"name":"email","kind":"scalar","type":"String"},{"name":"phone","kind":"scalar","type":"String"},{"name":"address","kind":"scalar","type":"String"},{"name":"note","kind":"scalar","type":"String"},{"name":"emailStatus","kind":"enum","type":"EmailStatus"},{"name":"emailAttempts","kind":"scalar","type":"Int"},{"name":"emailNextAttempt","kind":"scalar","type":"DateTime"},{"name":"emailLockedAt","kind":"scalar","type":"DateTime"},{"name":"emailSentAt","kind":"scalar","type":"DateTime"},{"name":"smsNextAttempt","kind":"scalar","type":"DateTime"},{"name":"smsAttempts","kind":"scalar","type":"Int"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"items","kind":"object","type":"OrderItem","relationName":"OrderToOrderItem"}],"dbName":null,"schema":null},"OrderItem":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"orderId","kind":"scalar","type":"String"},{"name":"productId","kind":"scalar","type":"String"},{"name":"order","kind":"object","type":"Order","relationName":"OrderToOrderItem"},{"name":"product","kind":"object","type":"Product","relationName":"OrderItemToProduct"},{"name":"name","kind":"scalar","type":"String"},{"name":"size","kind":"scalar","type":"String"},{"name":"quantity","kind":"scalar","type":"Int"},{"name":"price","kind":"scalar","type":"Int"}],"dbName":null,"schema":null}},"enums":{},"types":{}}');
config.parameterizationSchema = {
  strings: JSON.parse('["where","orderBy","cursor","user","order","products","_count","category","orderItems","product","items","orders","User.findUnique","User.findUniqueOrThrow","User.findFirst","User.findFirstOrThrow","User.findMany","data","User.createOne","User.createMany","User.createManyAndReturn","User.updateOne","User.updateMany","User.updateManyAndReturn","create","update","User.upsertOne","User.deleteOne","User.deleteMany","having","_avg","_sum","_min","_max","User.groupBy","User.aggregate","Category.findUnique","Category.findUniqueOrThrow","Category.findFirst","Category.findFirstOrThrow","Category.findMany","Category.createOne","Category.createMany","Category.createManyAndReturn","Category.updateOne","Category.updateMany","Category.updateManyAndReturn","Category.upsertOne","Category.deleteOne","Category.deleteMany","Category.groupBy","Category.aggregate","Product.findUnique","Product.findUniqueOrThrow","Product.findFirst","Product.findFirstOrThrow","Product.findMany","Product.createOne","Product.createMany","Product.createManyAndReturn","Product.updateOne","Product.updateMany","Product.updateManyAndReturn","Product.upsertOne","Product.deleteOne","Product.deleteMany","Product.groupBy","Product.aggregate","Order.findUnique","Order.findUniqueOrThrow","Order.findFirst","Order.findFirstOrThrow","Order.findMany","Order.createOne","Order.createMany","Order.createManyAndReturn","Order.updateOne","Order.updateMany","Order.updateManyAndReturn","Order.upsertOne","Order.deleteOne","Order.deleteMany","Order.groupBy","Order.aggregate","OrderItem.findUnique","OrderItem.findUniqueOrThrow","OrderItem.findFirst","OrderItem.findFirstOrThrow","OrderItem.findMany","OrderItem.createOne","OrderItem.createMany","OrderItem.createManyAndReturn","OrderItem.updateOne","OrderItem.updateMany","OrderItem.updateManyAndReturn","OrderItem.upsertOne","OrderItem.deleteOne","OrderItem.deleteMany","OrderItem.groupBy","OrderItem.aggregate","AND","OR","NOT","id","orderId","productId","name","size","quantity","price","equals","in","notIn","lt","lte","gt","gte","not","contains","startsWith","endsWith","userId","idempotencyKey","requestHash","OrderStatus","status","total","customerName","email","phone","address","note","EmailStatus","emailStatus","emailAttempts","emailNextAttempt","emailLockedAt","emailSentAt","smsNextAttempt","smsAttempts","createdAt","updatedAt","slug","description","stock","sizes","image","featured","categoryId","string_contains","string_starts_with","string_ends_with","array_starts_with","array_ends_with","array_contains","every","some","none","Role","role","passwordHash","tokenVersion","orderId_productId_size","userId_idempotencyKey","is","isNot","connectOrCreate","upsert","createMany","set","disconnect","delete","connect","updateMany","deleteMany","increment","decrement","multiply","divide"]'),
  graph: "vQI1UAsLAACyAQAgZAAArgEAMGUAABUAEGYAAK4BADBnAQAAAAFqAQCnAQAhgAEBAAAAAYwBQACxAQAhnwEAAK8BnwEioAEBAKcBACGhAQIAsAEAIQEAAAABACAZAwAAwQEAIAoAALcBACBkAAC9AQAwZQAAAwAQZgAAvQEAMGcBAKYBACF5AQCmAQAhegEApgEAIXsBAKcBACF9AAC-AX0ifgIAsAEAIX8BAKcBACGAAQEApwEAIYEBAQCnAQAhggEBAKcBACGDAQEApwEAIYUBAAC_AYUBIoYBAgCwAQAhhwFAALEBACGIAUAAwAEAIYkBQADAAQAhigFAAMABACGLAQIAsAEAIYwBQACxAQAhjQFAALEBACEFAwAApQIAIAoAAKICACCIAQAAzQEAIIkBAADNAQAgigEAAM0BACAaAwAAwQEAIAoAALcBACBkAAC9AQAwZQAAAwAQZgAAvQEAMGcBAAAAAXkBAKYBACF6AQCmAQAhewEApwEAIX0AAL4BfSJ-AgCwAQAhfwEApwEAIYABAQCnAQAhgQEBAKcBACGCAQEApwEAIYMBAQCnAQAhhQEAAL8BhQEihgECALABACGHAUAAsQEAIYgBQADAAQAhiQFAAMABACGKAUAAwAEAIYsBAgCwAQAhjAFAALEBACGNAUAAsQEAIaMBAAC8AQAgAwAAAAMAIAEAAAQAMAIAAAUAIAwEAAC6AQAgCQAAuwEAIGQAALkBADBlAAAHABBmAAC5AQAwZwEApgEAIWgBAKYBACFpAQCmAQAhagEApwEAIWsBAKcBACFsAgCwAQAhbQIAsAEAIQIEAACjAgAgCQAApAIAIA0EAAC6AQAgCQAAuwEAIGQAALkBADBlAAAHABBmAAC5AQAwZwEAAAABaAEApgEAIWkBAKYBACFqAQCnAQAhawEApwEAIWwCALABACFtAgCwAQAhogEAALgBACADAAAABwAgAQAACAAwAgAACQAgEQcAALYBACAIAAC3AQAgZAAAswEAMGUAAAsAEGYAALMBADBnAQCmAQAhagEApwEAIW0CALABACGMAUAAsQEAIY0BQACxAQAhjgEBAKcBACGPAQEApwEAIZABAgCwAQAhkQEAALQBACCSAQEApwEAIZMBIAC1AQAhlAEBAKYBACECBwAAoQIAIAgAAKICACARBwAAtgEAIAgAALcBACBkAACzAQAwZQAACwAQZgAAswEAMGcBAAAAAWoBAKcBACFtAgCwAQAhjAFAALEBACGNAUAAsQEAIY4BAQAAAAGPAQEApwEAIZABAgCwAQAhkQEAALQBACCSAQEApwEAIZMBIAC1AQAhlAEBAKYBACEDAAAACwAgAQAADAAwAgAADQAgAQAAAAsAIAMAAAAHACABAAAIADACAAAJACABAAAABwAgAQAAAAcAIAEAAAADACABAAAAAQAgCwsAALIBACBkAACuAQAwZQAAFQAQZgAArgEAMGcBAKYBACFqAQCnAQAhgAEBAKcBACGMAUAAsQEAIZ8BAACvAZ8BIqABAQCnAQAhoQECALABACEBCwAAoAIAIAMAAAAVACABAAAWADACAAABACADAAAAFQAgAQAAFgAwAgAAAQAgAwAAABUAIAEAABYAMAIAAAEAIAgLAACfAgAgZwEAAAABagEAAAABgAEBAAAAAYwBQAAAAAGfAQAAAJ8BAqABAQAAAAGhAQIAAAAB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-AgAAAAF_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_AYUBIoYBAgCwAQAhhwFAALEBACGIAUAAwAEAIYkBQADAAQAhigFAAMABACGLAQIAsAEAIYwBQACxAQAhjQFAALEBACEEbgAAAH0CbwAAAH0IcAAAAH0IdQAAnQF9IgRuAAAAhQECbwAAAIUBCHAAAACFAQh1AACbAYUBIghuQAAAAAFvQAAAAAVwQAAAAAVxQAAAAAFyQAAAAAFzQAAAAAF0QAAAAAF1QACXAQAhDQsAALIBACBkAACuAQAwZQAAFQAQZgAArgEAMGcBAKYBACFqAQCnAQAhgAEBAKcBACGMAUAAsQEAIZ8BAACvAZ8BIqABAQCnAQAhoQECALABACGkAQAAFQAgpQEAABUAIAAAAAAAAakBAQAAAAEFqQECAAAAAa8BAgAAAAGwAQIAAAABsQECAAAAAbIBAgAAAAEFGAAAtgIAIBkAALwCACCmAQAAtwIAIKcBAAC7AgAgrAEAAAUAIAUYAAC0AgAgGQAAuQIAIKYBAAC1AgAgpwEAALgCACCsAQAADQAgAxgAALYCACCmAQAAtwIAIKwBAAAFACADGAAAtAIAIKYBAAC1AgAgrAEAAA0AIAAAAAAAAAGpAQAAAH0CAakBAAAAhQECAakBQAAAAAEBqQFAAAAAAQUYAACuAgAgGQAAsgIAIKYBAACvAgAgpwEAALECACCsAQAAAQAgCxgAANkBADAZAADeAQAwpgEAANoBADCnAQAA2wEAMKgBAADcAQAgqQEAAN0BADCqAQAA3QEAMKsBAADdAQAwrAEAAN0BADCtAQAA3wEAMK4BAADgAQAwBwkAAMwBACBnAQAAAAFpAQAAAAFqAQAAAAFrAQAAAAFsAgAAAAFtAgAAAAECAAAACQAgGAAA5AEAIAMAAAAJACAYAADkAQAgGQAA4wEAIAERAACwAgAwDQQAALoBACAJAAC7AQAgZAAAuQEAMGUAAAcAEGYAALkBADBnAQAAAAFoAQCmAQAhaQEApgEAIWoBAKcBACFrAQCnAQAhbAIAsAEAIW0CALABACGiAQAAuAEAIAIAAAAJACARAADjAQAgAgAAAOEBACARAADiAQAgCmQAAOABADBlAADhAQAQZgAA4AEAMGcBAKYBACFoAQCmAQAhaQEApgEAIWoBAKcBACFrAQCnAQAhbAIAsAEAIW0CALABACEKZAAA4AEAMGUAAOEBABBmAADgAQAwZwEApgEAIWgBAKYBACFpAQCmAQAhagEApwEAIWsBAKcBACFsAgCwAQAhbQIAsAEAIQZnAQDHAQAhaQEAxwEAIWoBAMcBACFrAQDHAQAhbAIAyAEAIW0CAMgBACEHCQAAygEAIGcBAMcBACFpAQDHAQAhagEAxwEAIWsBAMcBACFsAgDIAQAhbQIAyAEAIQcJAADMAQAgZwEAAAABaQEAAAABagEAAAABawEAAAABbAIAAAABbQIAAAABAxgAAK4CACCmAQAArwIAIKwBAAABACAEGAAA2QEAMKYBAADaAQAwqAEAANwBACCsAQAA3QEAMAAAAAAAAakBIAAAAAEFGAAAqAIAIBkAAKwCACCmAQAAqQIAIKcBAACrAgAgrAEAACsAIAsYAADvAQAwGQAA8wEAMKYBAADwAQAwpwEAAPEBADCoAQAA8gEAIKkBAADdAQAwqgEAAN0BADCrAQAA3QEAMKwBAADdAQAwrQEAAPQBADCuAQAA4AEAMAcEAADLAQAgZwEAAAABaAEAAAABagEAAAABawEAAAABbAIAAAABbQIAAAABAgAAAAkAIBgAAPcBACADAAAACQAgGAAA9wEAIBkAAPYBACABEQAAqgIAMAIAAAAJACARAAD2AQAgAgAAAOEBACARAAD1AQAgBmcBAMcBACFoAQDHAQAhagEAxwEAIWsBAMcBACFsAgDIAQAhbQIAyAEAIQcEAADJAQAgZwEAxwEAIWgBAMcBACFqAQDHAQAhawEAxwEAIWwCAMgBACFtAgDIAQAhBwQAAMsBACBnAQAAAAFoAQAAAAFqAQAAAAFrAQAAAAFsAgAAAAFtAgAAAAEDGAAAqAIAIKYBAACpAgAgrAEAACsAIAQYAADvAQAwpgEAAPABADCoAQAA8gEAIKwBAADdAQAwAAAACxgAAP4BADAZAACDAgAwpgEAAP8BADCnAQAAgAIAMKgBAACBAgAgqQEAAIICADCqAQAAggIAMKsBAACCAgAwrAEAAIICADCtAQAAhAIAMK4BAACFAgAwDAgAAPkBACBnAQAAAAFqAQAAAAFtAgAAAAGMAUAAAAABjQFAAAAAAY4BAQAAAAGPAQEAAAABkAECAAAAAZEBgAAAAAGSAQEAAAABkwEgAAAAAQIAAAANACAYAACJAgAgAwAAAA0AIBgAAIkCACAZAACIAgAgAREAAKcCADARBwAAtgEAIAgAALcBACBkAACzAQAwZQAACwAQZgAAswEAMGcBAAAAAWoBAKcBACFtAgCwAQAhjAFAALEBACGNAUAAsQEAIY4BAQAAAAGPAQEApwEAIZABAgCwAQAhkQEAALQBACCSAQEApwEAIZMBIAC1AQAhlAEBAKYBACECAAAADQAgEQAAiAIAIAIAAACGAgAgEQAAhwIAIA9kAACFAgAwZQAAhgIAEGYAAIUCADBnAQCmAQAhagEApwEAIW0CALABACGMAUAAsQEAIY0BQACxAQAhjgEBAKcBACGPAQEApwEAIZABAgCwAQAhkQEAALQBACCSAQEApwEAIZMBIAC1AQAhlAEBAKYBACEPZAAAhQIAMGUAAIYCABBmAACFAgAwZwEApgEAIWoBAKcBACFtAgCwAQAhjAFAALEBACGNAUAAsQEAIY4BAQCnAQAhjwEBAKcBACGQAQIAsAEAIZEBAAC0AQAgkgEBAKcBACGTASAAtQEAIZQBAQCmAQAhC2cBAMcBACFqAQDHAQAhbQIAyAEAIYwBQADVAQAhjQFAANUBACGOAQEAxwEAIY8BAQDHAQAhkAECAMgBACGRAYAAAAABkgEBAMcBACGTASAA7AEAIQwIAADuAQAgZwEAxwEAIWoBAMcBACFtAgDIAQAhjAFAANUBACGNAUAA1QEAIY4BAQDHAQAhjwEBAMcBACGQAQIAyAEAIZEBgAAAAAGSAQEAxwEAIZMBIADsAQAhDAgAAPkBACBnAQAAAAFqAQAAAAFtAgAAAAGMAUAAAAABjQFAAAAAAY4BAQAAAAGPAQEAAAABkAECAAAAAZEBgAAAAAGSAQEAAAABkwEgAAAAAQQYAAD-AQAwpgEAAP8BADCoAQAAgQIAIKwBAACCAgAwAAAAAAAAAakBAAAAnwECCxgAAJMCADAZAACYAgAwpgEAAJQCADCnAQAAlQIAMKgBAACWAgAgqQEAAJcCADCqAQAAlwIAMKsBAACXAgAwrAEAAJcCADCtAQAAmQIAMK4BAACaAgAwFAoAAOYBACBnAQAAAAF6AQAAAAF7AQAAAAF9AAAAfQJ-AgAAAAF_AQAAAAGAAQEAAAABgQEBAAAAAYIBAQAAAAGDAQEAAAABhQEAAACFAQKGAQIAAAABhwFAAAAAAYgBQAAAAAGJAUAAAAABigFAAAAAAYsBAgAAAAGMAUAAAAABjQFAAAAAAQIAAAAFACAYAACeAgAgAwAAAAUAIBgAAJ4CACAZAACdAgAgAREAAKYCADAaAwAAwQEAIAoAALcBACBkAAC9AQAwZQAAAwAQZgAAvQEAMGcBAAAAAXkBAKYBACF6AQCmAQAhewEApwEAIX0AAL4BfSJ-AgCwAQAhfwEApwEAIYABAQCnAQAhgQEBAKcBACGCAQEApwEAIYMBAQCnAQAhhQEAAL8BhQEihgECALABACGHAUAAsQEAIYgBQADAAQAhiQFAAMABACGKAUAAwAEAIYsBAgCwAQAhjAFAALEBACGNAUAAsQEAIaMBAAC8AQAgAgAAAAUAIBEAAJ0CACACAAAAmwIAIBEAAJwCACAXZAAAmgIAMGUAAJsCABBmAACaAgAwZwEApgEAIXkBAKYBACF6AQCmAQAhewEApwEAIX0AAL4BfSJ-AgCwAQAhfwEApwEAIYABAQCnAQAhgQEBAKcBACGCAQEApwEAIYMBAQCnAQAhhQEAAL8BhQEihgECALABACGHAUAAsQEAIYgBQADAAQAhiQFAAMABACGKAUAAwAEAIYsBAgCwAQAhjAFAALEBACGNAUAAsQEAIRdkAACaAgAwZQAAmwIAEGYAAJoCADBnAQCmAQAheQEApgEAIXoBAKYBACF7AQCnAQAhfQAAvgF9In4CALABACF_AQCnAQAhgAEBAKcBACGBAQEApwEAIYIBAQCnAQAhgwEBAKcBACGFAQAAvwGFASKGAQIAsAEAIYcBQACxAQAhiAFAAMABACGJAUAAwAEAIYoBQADAAQAhiwECALABACGMAUAAsQEAIY0BQACxAQAhE2cBAMcBACF6AQDHAQAhewEAxwEAIX0AANMBfSJ-AgDIAQAhfwEAxwEAIYABAQDHAQAhgQEBAMcBACGCAQEAxwEAIYMBAQDHAQAhhQEAANQBhQEihgECAMgBACGHAUAA1QEAIYgBQADWAQAhiQFAANYBACGKAUAA1gEAIYsBAgDIAQAhjAFAANUBACGNAUAA1QEAIRQKAADYAQAgZwEAxwEAIXoBAMcBACF7AQDHAQAhfQAA0wF9In4CAMgBACF_AQDHAQAhgAEBAMcBACGBAQEAxwEAIYIBAQDHAQAhgwEBAMcBACGFAQAA1AGFASKGAQIAyAEAIYcBQADVAQAhiAFAANYBACGJAUAA1gEAIYoBQADWAQAhiwECAMgBACGMAUAA1QEAIY0BQADVAQAhFAoAAOYBACBnAQAAAAF6AQAAAAF7AQAAAAF9AAAAfQJ-AgAAAAF_AQAAAAGAAQEAAAABgQEBAAAAAYIBAQAAAAGDAQEAAAABhQEAAACFAQKGAQIAAAABhwFAAAAAAYgBQAAAAAGJAUAAAAABigFAAAAAAYsBAgAAAAGMAUAAAAABjQFAAAAAAQQYAACTAgAwpgEAAJQCADCoAQAAlgIAIKwBAACXAgAwAAEFAACLAgAgAAUDAAClAgAgCgAAogIAIIgBAADNAQAgiQEAAM0BACCKAQAAzQEAIAIHAAChAgAgCAAAogIAIAELAACgAgAgE2cBAAAAAXoBAAAAAXsBAAAAAX0AAAB9An4CAAAAAX8BAAAAAYABAQAAAAGBAQEAAAABggEBAAAAAYMBAQAAAAGFAQAAAIUBAoYBAgAAAAGHAUAAAAABiAFAAAAAAYkBQAAAAAGKAUAAAAABiwECAAAAAYwBQAAAAAGNAUAAAAABC2cBAAAAAWoBAAAAAW0CAAAAAYwBQAAAAAGNAUAAAAABjgEBAAAAAY8BAQAAAAGQAQIAAAABkQGAAAAAAZIBAQAAAAGTASAAAAABA2cBAAAAAWoBAAAAAY4BAQAAAAECAAAAKwAgGAAAqAIAIAZnAQAAAAFoAQAAAAFqAQAAAAFrAQAAAAFsAgAAAAFtAgAAAAEDAAAALgAgGAAAqAIAIBkAAK0CACAFAAAALgAgEQAArQIAIGcBAMcBACFqAQDHAQAhjgEBAMcBACEDZwEAxwEAIWoBAMcBACGOAQEAxwEAIQdnAQAAAAFqAQAAAAGAAQEAAAABjAFAAAAAAZ8BAAAAnwECoAEBAAAAAaEBAgAAAAECAAAAAQAgGAAArgIAIAZnAQAAAAFpAQAAAAFqAQAAAAFrAQAAAAFsAgAAAAFtAgAAAAEDAAAAFQAgGAAArgIAIBkAALMCACAJAAAAFQAgEQAAswIAIGcBAMcBACFqAQDHAQAhgAEBAMcBACGMAUAA1QEAIZ8BAACRAp8BIqABAQDHAQAhoQECAMgBACEHZwEAxwEAIWoBAMcBACGAAQEAxwEAIYwBQADVAQAhnwEAAJECnwEioAEBAMcBACGhAQIAyAEAIQ0HAAD4AQAgZwEAAAABagEAAAABbQIAAAABjAFAAAAAAY0BQAAAAAGOAQEAAAABjwEBAAAAAZABAgAAAAGRAYAAAAABkgEBAAAAAZMBIAAAAAGUAQEAAAABAgAAAA0AIBgAALQCACAVAwAA5QEAIGcBAAAAAXkBAAAAAXoBAAAAAXsBAAAAAX0AAAB9An4CAAAAAX8BAAAAAYABAQAAAAGBAQEAAAABggEBAAAAAYMBAQAAAAGFAQAAAIUBAoYBAgAAAAGHAUAAAAABiAFAAAAAAYkBQAAAAAGKAUAAAAABiwECAAAAAYwBQAAAAAGNAUAAAAABAgAAAAUAIBgAALYCACADAAAACwAgGAAAtAIAIBkAALoCACAPAAAACwAgBwAA7QEAIBEAALoCACBnAQDHAQAhagEAxwEAIW0CAMgBACGMAUAA1QEAIY0BQADVAQAhjgEBAMcBACGPAQEAxwEAIZABAgDIAQAhkQGAAAAAAZIBAQDHAQAhkwEgAOwBACGUAQEAxwEAIQ0HAADtAQAgZwEAxwEAIWoBAMcBACFtAgDIAQAhjAFAANUBACGNAUAA1QEAIY4BAQDHAQAhjwEBAMcBACGQAQIAyAEAIZEBgAAAAAGSAQEAxwEAIZMBIADsAQAhlAEBAMcBACEDAAAAAwAgGAAAtgIAIBkAAL0CACAXAAAAAwAgAwAA1wEAIBEAAL0CACBnAQDHAQAheQEAxwEAIXoBAMcBACF7AQDHAQAhfQAA0wF9In4CAMgBACF_AQDHAQAhgAEBAMcBACGBAQEAxwEAIYIBAQDHAQAhgwEBAMcBACGFAQAA1AGFASKGAQIAyAEAIYcBQADVAQAhiAFAANYBACGJAUAA1gEAIYoBQADWAQAhiwECAMgBACGMAUAA1QEAIY0BQADVAQAhFQMAANcBACBnAQDHAQAheQEAxwEAIXoBAMcBACF7AQDHAQAhfQAA0wF9In4CAMgBACF_AQDHAQAhgAEBAMcBACGBAQEAxwEAIYIBAQDHAQAhgwEBAMcBACGFAQAA1AGFASKGAQIAyAEAIYcBQADVAQAhiAFAANYBACGJAUAA1gEAIYoBQADWAQAhiwECAMgBACGMAUAA1QEAIY0BQADVAQAhAgYACQsGAgMDAAEGAAgKCgMCBAACCQAEAwYABwcABQgQAwIFDgQGAAYBBQ8AAQgRAAEKEgABCxMAAAAABQYADh4ADx8AECAAESEAEgAAAAAABQYADh4ADx8AECAAESEAEgAAAwYAFyAAGCEAGQAAAAMGABcgABghABkBBwAFAQcABQUGAB4eAB8fACAgACEhACIAAAAAAAUGAB4eAB8fACAgACEhACIBAwABAQMAAQUGACceACgfACkgACohACsAAAAAAAUGACceACgfACkgACohACsCBAACCQAEAgQAAgkABAUGADAeADEfADIgADMhADQAAAAAAAUGADAeADEfADIgADMhADQMAgENFAEOFwEPGAEQGQESGwETHQoUHgsVIAEWIgoXIwwaJAEbJQEcJgoiKQ0jKhMkLAUlLQUmMAUnMQUoMgUpNAUqNgorNxQsOQUtOwouPBUvPQUwPgUxPwoyQhYzQxo0RAQ1RQQ2RgQ3RwQ4SAQ5SgQ6TAo7TRs8TwQ9UQo-Uhw_UwRAVARBVQpCWB1DWSNEWgJFWwJGXAJHXQJIXgJJYAJKYgpLYyRMZQJNZwpOaCVPaQJQagJRawpSbiZTbyxUcANVcQNWcgNXcwNYdANZdgNaeApbeS1cewNdfQpefi5ffwNggAEDYYEBCmKEAS9jhQE1"
};
async function decodeBase64AsWasm(wasmBase64) {
  const { Buffer: Buffer2 } = await import("node:buffer");
  const wasmArray = Buffer2.from(wasmBase64, "base64");
  return new WebAssembly.Module(wasmArray);
}
config.compilerWasm = {
  getRuntime: async () => await import("@prisma/client/runtime/query_compiler_fast_bg.postgresql.mjs"),
  getQueryCompilerWasmModule: async () => {
    const { wasm } = await import("@prisma/client/runtime/query_compiler_fast_bg.postgresql.wasm-base64.mjs");
    return await decodeBase64AsWasm(wasm);
  },
  importName: "./query_compiler_fast_bg.js"
};
function getPrismaClientClass() {
  return runtime.getPrismaClient(config);
}

// server/generated/prisma/internal/prismaNamespace.ts
var prismaNamespace_exports = {};
__export(prismaNamespace_exports, {
  AnyNull: () => AnyNull2,
  CategoryScalarFieldEnum: () => CategoryScalarFieldEnum,
  DbNull: () => DbNull2,
  Decimal: () => Decimal2,
  JsonNull: () => JsonNull2,
  JsonNullValueFilter: () => JsonNullValueFilter,
  JsonNullValueInput: () => JsonNullValueInput,
  ModelName: () => ModelName,
  NullTypes: () => NullTypes2,
  NullsOrder: () => NullsOrder,
  OrderItemScalarFieldEnum: () => OrderItemScalarFieldEnum,
  OrderScalarFieldEnum: () => OrderScalarFieldEnum,
  PrismaClientInitializationError: () => PrismaClientInitializationError2,
  PrismaClientKnownRequestError: () => PrismaClientKnownRequestError2,
  PrismaClientRustPanicError: () => PrismaClientRustPanicError2,
  PrismaClientUnknownRequestError: () => PrismaClientUnknownRequestError2,
  PrismaClientValidationError: () => PrismaClientValidationError2,
  ProductScalarFieldEnum: () => ProductScalarFieldEnum,
  QueryMode: () => QueryMode,
  SortOrder: () => SortOrder,
  Sql: () => Sql2,
  TransactionIsolationLevel: () => TransactionIsolationLevel,
  UserScalarFieldEnum: () => UserScalarFieldEnum,
  defineExtension: () => defineExtension,
  empty: () => empty2,
  getExtensionContext: () => getExtensionContext,
  join: () => join2,
  prismaVersion: () => prismaVersion,
  raw: () => raw2,
  sql: () => sql
});
import * as runtime2 from "@prisma/client/runtime/client";
var PrismaClientKnownRequestError2 = runtime2.PrismaClientKnownRequestError;
var PrismaClientUnknownRequestError2 = runtime2.PrismaClientUnknownRequestError;
var PrismaClientRustPanicError2 = runtime2.PrismaClientRustPanicError;
var PrismaClientInitializationError2 = runtime2.PrismaClientInitializationError;
var PrismaClientValidationError2 = runtime2.PrismaClientValidationError;
var sql = runtime2.sqltag;
var empty2 = runtime2.empty;
var join2 = runtime2.join;
var raw2 = runtime2.raw;
var Sql2 = runtime2.Sql;
var Decimal2 = runtime2.Decimal;
var getExtensionContext = runtime2.Extensions.getExtensionContext;
var prismaVersion = {
  client: "7.10.1",
  engine: "d1b3f377ca835d73fd50954a5e22128b9ebdd6b8"
};
var NullTypes2 = {
  DbNull: runtime2.NullTypes.DbNull,
  JsonNull: runtime2.NullTypes.JsonNull,
  AnyNull: runtime2.NullTypes.AnyNull
};
var DbNull2 = runtime2.DbNull;
var JsonNull2 = runtime2.JsonNull;
var AnyNull2 = runtime2.AnyNull;
var ModelName = {
  User: "User",
  Category: "Category",
  Product: "Product",
  Order: "Order",
  OrderItem: "OrderItem"
};
var TransactionIsolationLevel = runtime2.makeStrictEnum({
  ReadUncommitted: "ReadUncommitted",
  ReadCommitted: "ReadCommitted",
  RepeatableRead: "RepeatableRead",
  Serializable: "Serializable"
});
var UserScalarFieldEnum = {
  id: "id",
  email: "email",
  name: "name",
  role: "role",
  passwordHash: "passwordHash",
  tokenVersion: "tokenVersion",
  createdAt: "createdAt"
};
var CategoryScalarFieldEnum = {
  id: "id",
  name: "name",
  slug: "slug"
};
var ProductScalarFieldEnum = {
  id: "id",
  name: "name",
  slug: "slug",
  description: "description",
  price: "price",
  stock: "stock",
  sizes: "sizes",
  image: "image",
  featured: "featured",
  categoryId: "categoryId",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var OrderScalarFieldEnum = {
  id: "id",
  userId: "userId",
  idempotencyKey: "idempotencyKey",
  requestHash: "requestHash",
  status: "status",
  total: "total",
  customerName: "customerName",
  email: "email",
  phone: "phone",
  address: "address",
  note: "note",
  emailStatus: "emailStatus",
  emailAttempts: "emailAttempts",
  emailNextAttempt: "emailNextAttempt",
  emailLockedAt: "emailLockedAt",
  emailSentAt: "emailSentAt",
  smsNextAttempt: "smsNextAttempt",
  smsAttempts: "smsAttempts",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var OrderItemScalarFieldEnum = {
  id: "id",
  orderId: "orderId",
  productId: "productId",
  name: "name",
  size: "size",
  quantity: "quantity",
  price: "price"
};
var SortOrder = {
  asc: "asc",
  desc: "desc"
};
var JsonNullValueInput = {
  JsonNull: JsonNull2
};
var QueryMode = {
  default: "default",
  insensitive: "insensitive"
};
var JsonNullValueFilter = {
  DbNull: DbNull2,
  JsonNull: JsonNull2,
  AnyNull: AnyNull2
};
var NullsOrder = {
  first: "first",
  last: "last"
};
var defineExtension = runtime2.Extensions.defineExtension;

// server/generated/prisma/enums.ts
var enums_exports = {};
__export(enums_exports, {
  EmailStatus: () => EmailStatus,
  OrderStatus: () => OrderStatus,
  Role: () => Role
});
var Role = {
  user: "user",
  admin: "admin"
};
var OrderStatus = {
  new: "new",
  confirmed: "confirmed",
  shipped: "shipped",
  completed: "completed",
  cancelled: "cancelled"
};
var EmailStatus = {
  pending: "pending",
  sending: "sending",
  sent: "sent",
  failed: "failed"
};

// server/generated/prisma/client.ts
globalThis["__dirname"] = path.dirname(fileURLToPath(import.meta.url));
var PrismaClient = getPrismaClientClass();
export {
  enums_exports as $Enums,
  EmailStatus,
  OrderStatus,
  prismaNamespace_exports as Prisma,
  PrismaClient,
  Role
};
