import { NodeIO } from "@gltf-transform/core";
import { weld, prune, dedup } from "@gltf-transform/functions";

const io = new NodeIO();
const doc = await io.read("assets/treefish.glb");
const root = doc.getRoot();
const node = root.listNodes().find((n) => n.getName() === "empty_4");
if (!node) throw new Error("body node not found");
const mesh = node.getMesh();
if (!mesh) throw new Error("body mesh not found");

const out = new (await import("@gltf-transform/core")).Document();
const buffer = out.createBuffer();
const outMesh = out.createMesh("SurfboardBody");
for (const prim of mesh.listPrimitives()) {
  const p = out.createPrimitive();
  const pos = prim.getAttribute("POSITION");
  const nor = prim.getAttribute("NORMAL");
  p.setAttribute(
    "POSITION",
    out
      .createAccessor("POSITION")
      .setType("VEC3")
      .setArray(pos.getArray().slice())
      .setBuffer(buffer),
  );
  if (nor) {
    p.setAttribute(
      "NORMAL",
      out
        .createAccessor("NORMAL")
        .setType("VEC3")
        .setArray(nor.getArray().slice())
        .setBuffer(buffer),
    );
  }
  outMesh.addPrimitive(p);
}
const outNode = out.createNode("SurfboardBody").setMesh(outMesh);
out.createScene("Scene").addChild(outNode);

await out.transform(weld({ tolerance: 0.0001 }), dedup(), prune());
const pos = outMesh.listPrimitives()[0].getAttribute("POSITION");
console.log("verts", pos.getCount());
await io.write("public/models/fish-body.glb", out);
