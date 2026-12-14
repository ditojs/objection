# Custom query builder (extending the query builder)

You can extend the [QueryBuilder](/api/query-builder/) returned by [query()](/api/model/static-methods.html#static-query), [relatedQuery()](/api/model/static-methods.html#static-relatedquery), [\$relatedQuery()](/api/model/instance-methods.html#relatedquery) and [\$query()](/api/model/instance-methods.html#query) methods (and all other methods that create a [QueryBuilder](/api/query-builder/)) by setting the model class's static [QueryBuilder](/api/model/static-properties.html#static-querybuilder) property.

```js
// MyQueryBuilder.js
import { QueryBuilder } from 'objection';

export class MyQueryBuilder extends QueryBuilder {
  myCustomMethod(something) {
    doSomething(something);
    return this;
  }
}

// Person.js
import { MyQueryBuilder } from './MyQueryBuilder.js';

class Person extends Model {
  static get QueryBuilder() {
    return MyQueryBuilder;
  }
}
```

Now you can do this:

```js
await Person.query().where('id', 1).myCustomMethod(1).where('foo', 'bar');
```

If you want to set the custom query builder for all model classes you can just set the [QueryBuilder](/api/model/static-properties.html#static-querybuilder) property of the [Model](/api/model/) base class. A cleaner option would be to create your own Model subclass, set its [QueryBuilder](/api/query-builder/) property and inherit all your models from the custom Model class.

```js
// BaseModel.js
import { MyQueryBuilder } from './MyQueryBuilder.js';

export class BaseModel extends Model {
  static get QueryBuilder() {
    return MyQueryBuilder;
  }
}

// Person.js
import { BaseModel } from './BaseModel.js';

// Person now uses MyQueryBuilder
class Person extends BaseModel {}
```

Whenever a [QueryBuilder](/api/query-builder/) instance is created it is done by calling the static [query()](/api/model/static-methods.html#static-query) method. If you don't need to add methods, but simply modify the query, you can override the [query()](/api/model/static-methods.html#static-query).

```js
class BaseModel extends Model {
  static query(...args) {
    const query = super.query(...args);

    // Somehow modify the query.
    return query.runAfter((result) => {
      console.log(this.name, 'got result', result);
      return result;
    });
  }
}
```

Queries are cloned before they run, and by methods like [page()](/api/query-builder/other-methods.html#page) and [resultSize()](/api/query-builder/other-methods.html#resultsize). The clone is created with the constructor of your query builder, and objection only copies its own state to it. If your query builder keeps state in its own fields, override `clone()` to copy them too:

```js
export class SoftDeleteQueryBuilder extends QueryBuilder {
  constructor(...args) {
    super(...args);
    this.includeDeleted = false;
  }

  withDeleted() {
    this.includeDeleted = true;
    return this;
  }

  clone() {
    const clone = super.clone();
    clone.includeDeleted = this.includeDeleted;
    return clone;
  }
}
```

::: tip
TIP: Consider using [modifiers](/recipes/modifiers.html#usage-in-a-query) instead of extending the query builder. You can often achieve the same flexibility with both.
:::

# Extending the query builder in typescript

With typescript, you need to add an extra type property to the custom query builder, so that methods like `first()`, `findById()`, `patch()` or `page()` return your query builder instead of the plain `QueryBuilder`. You also need to declare the query builder type on the model. The good news is that you only need to define them once for the shared `BaseModel`. If you don't already have one, it's time to create it.

```ts
import { Model, QueryBuilder } from 'objection';

class MyQueryBuilder<M extends Model, R = M[], X = unknown> extends QueryBuilder<M, R, X> {
  // This is necessary. You can just copy-paste it and change the name of the
  // query builder class.
  declare RebindType: MyQueryBuilder<this['~M'], this['~R'], this['~X']>;

  myCustomMethod(something: number): this {
    doSomething(something);
    return this;
  }
}

class BaseModel extends Model {
  // Both of these are needed.
  declare QueryBuilderType: MyQueryBuilder<this>;
  static QueryBuilder = MyQueryBuilder;
}
```

Now all models you inherit from `BaseModel` use `MyQueryBuilder` as a query builder.

```js
class Person extends BaseModel {
  static tableName = 'persons';
}

await Person.query().where('id', 1).myCustomMethod(1).where('foo', 'bar');
await Person.query().findById(1).myCustomMethod(1);
```

Methods that override query builder methods can use the helper types for their return types, e.g. `MaybeSingleQueryBuilder<this>` for `findById()`, `NumberQueryBuilder<this>` for `patch()`, `NumberQueryBuilder<MaybeSingleQueryBuilder<this>>` for `patchById()` and `WithGraphQueryBuilder<this, E>` for `withGraphFetched()`.

Most query builder methods are declared as properties in the typings, e.g. `where: WhereMethod<this>`, so that methods with the same overloads share them. TypeScript doesn't let a subclass override a property with a method (TS2425), so override them on the prototype:

```ts
MyQueryBuilder.prototype.where = function (this: MyQueryBuilder<Model>, ...args: any[]) {
  doSomething(args);
  return (QueryBuilder.prototype.where as any).apply(this, args);
};
```

::: tip
TIP: Consider using [modifiers](/recipes/modifiers.html#usage-in-a-query) instead of extending the query builder. You can often achieve the same flexibility with both.
:::
