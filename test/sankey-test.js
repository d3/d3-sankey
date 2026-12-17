var tape = require("tape"),
    d3 = require("../");

tape.skip("sankey(energy) returns the expected results", function(test) {
  var sankey = d3.sankey().nodeWidth(15).nodePadding(10).extent([[1, 1], [959, 494]]),
      energy = sankey(require("./energy"));
  test.deepEqual(energy.nodes.map(nodePosition), require("./energy-nodes"));
  test.deepEqual(energy.links.map(linkPosition), require("./energy-links"));
  test.end();
});

function nodePosition(node) {
  return {
    x: round(node.x0),
    dx: round(node.x1 - node.x0),
    y: round(node.y0),
    dy: round(node.y1 - node.y0)
  };
}

function linkPosition(link) {
  return {
    source: nodePosition(link.source),
    target: nodePosition(link.target),
    dy: round(link.width),
    sy: round(link.y0 - link.source.y0 - link.width / 2),
    ty: round(link.y1 - link.target.y0 - link.width / 2)
  };
}

function round(x) {
  return Math.round(x * 10) / 10;
}


tape("sankey.flowScale fixes widths across graphs", function(test) {
  function graph(a, b) {
    return {nodes: [{}, {}, {}], links: [
      {source: 0, target: 2, value: a},
      {source: 1, target: 2, value: b}
    ]};
  }
  var sankey = d3.sankey().extent([[0, 0], [500, 300]]).nodePadding(10);
  test.equal(sankey.flowScale(), null);
  test.equal(sankey.flowScale(2), sankey);
  test.equal(sankey.flowScale(), 2);
  var a = sankey(graph(10, 20)), b = sankey(graph(10, 80));
  test.equal(a.links[0].width, 20);
  test.equal(b.links[0].width, 20);
  test.equal(a.links[1].width, 40);
  test.equal(b.links[1].width, 160);
  [a, b].forEach(function(g) {
    g.nodes.forEach(function(n) {
      test.ok(Math.abs(n.y1 - n.y0 - n.value * 2) < 1e-8);
      test.ok(n.y0 >= -1e-8 && n.y1 <= 300 + 1e-8);
    });
  });
  test.throws(function() { sankey(graph(100, 100)); }, /flow scale exceeds extent/);
  test.throws(function() { sankey.flowScale(0); }, /invalid flow scale/);
  test.throws(function() { sankey.flowScale(-1); }, /invalid flow scale/);
  test.throws(function() { sankey.flowScale(Infinity); }, /invalid flow scale/);
  test.throws(function() { sankey.flowScale(NaN); }, /invalid flow scale/);
  test.equal(sankey.flowScale(), 2);
  sankey.flowScale(null);
  test.equal(sankey.flowScale(), null);
  var restored = sankey(graph(10, 20)), automatic = d3.sankey().extent([[0, 0], [500, 300]]).nodePadding(10)(graph(10, 20));
  test.deepEqual(restored.links.map(linkPosition), automatic.links.map(linkPosition));
  test.deepEqual(restored.nodes.map(nodePosition), automatic.nodes.map(nodePosition));
  test.end();
});
