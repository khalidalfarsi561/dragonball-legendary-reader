/// <reference path="../pb_data/types.d.ts" />
migrate((db) => {
  const collections = [
    {
      "id": "users",
      "name": "users",
      "type": "auth",
      "listRule": "@request.auth.id != ''",
      "viewRule": "@request.auth.id != ''",
      "fields": [
        { "name": "username", "type": "text", "required": true, "max": 128 },
        { "name": "email", "type": "email", "required": true, "unique": true },
        { "name": "password", "type": "text", "required": true, "hidden": true },
        { "name": "avatar", "type": "file", "required": false },
        { "name": "role", "type": "select", "required": true, "options": { "values": ["admin", "user"], "maxSelect": 1 } },
        { "name": "reader_preferences", "type": "json", "required": false }
      ]
    },
    {
      "id": "manga_series",
      "name": "manga_series",
      "type": "base",
      "listRule": "@request.auth.id != ''",
      "viewRule": "@request.auth.id != ''",
      "fields": [
        { "name": "title", "type": "text", "required": true, "max": 256 },
        { "name": "description", "type": "text", "required": false, "max": 4096 },
        { "name": "cover_image", "type": "file", "required": false },
        { "name": "author", "type": "text", "required": true, "max": 128 },
        { "name": "status", "type": "select", "required": true, "options": { "values": ["Ongoing", "Completed"], "maxSelect": 1 } },
        { "name": "tags", "type": "json", "required": false }
      ]
    },
    {
      "id": "chapters",
      "name": "chapters",
      "type": "base",
      "listRule": "@request.auth.id != ''",
      "viewRule": "@request.auth.id != ''",
      "fields": [
        { "name": "manga_id", "type": "relation", "required": true, "options": { "collectionId": "manga_series", "cascadeDelete": true } },
        { "name": "chapter_number", "type": "number", "required": true },
        { "name": "title", "type": "text", "required": false, "max": 256 },
        { "name": "publish_date", "type": "date", "required": false },
        { "name": "views_count", "type": "number", "required": false, "onCreate": false }
      ]
    },
    {
      "id": "pages",
      "name": "pages",
      "type": "base",
      "listRule": "@request.auth.id != ''",
      "viewRule": "@request.auth.id != ''",
      "fields": [
        { "name": "chapter_id", "type": "relation", "required": true, "options": { "collectionId": "chapters", "cascadeDelete": true } },
        { "name": "page_number", "type": "number", "required": true },
        { "name": "image_data", "type": "file", "required": true },
        { "name": "encrypted", "type": "bool", "required": false }
      ]
    },
    {
      "id": "reading_progress",
      "name": "reading_progress",
      "type": "base",
      "listRule": "@request.auth.id = user",
      "viewRule": "@request.auth.id = user",
      "createRule": "@request.auth.id != ''",
      "updateRule": "@request.auth.id = user",
      "fields": [
        { "name": "user", "type": "relation", "required": true, "options": { "collectionId": "users", "cascadeDelete": true } },
        { "name": "manga_id", "type": "relation", "required": true, "options": { "collectionId": "manga_series", "cascadeDelete": true } },
        { "name": "last_chapter_read", "type": "relation", "required": true, "options": { "collectionId": "chapters", "cascadeDelete": true } },
        { "name": "status", "type": "select", "required": true, "options": { "values": ["Reading", "Completed", "On Hold", "Dropped"], "maxSelect": 1 } }
      ]
    }
  ];

  const dao = new Dao(db);
  for (let config of collections) {
    const collection = new Collection(config);
    dao.saveCollection(collection);
  }
}, (db) => {
  const dao = new Dao(db);
  dao.deleteCollection(dao.findCollectionByNameOrId("reading_progress"));
  dao.deleteCollection(dao.findCollectionByNameOrId("pages"));
  dao.deleteCollection(dao.findCollectionByNameOrId("chapters"));
  dao.deleteCollection(dao.findCollectionByNameOrId("manga_series"));
  dao.deleteCollection(dao.findCollectionByNameOrId("users"));
});
