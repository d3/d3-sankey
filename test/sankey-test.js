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

tape("a single unlinked node is centered within the extent", function(test) {
  var sankey = d3.sankey().nodeWidth(10).extent([[10, 20], [110, 80]]);
  var node = sankey({nodes: [{}], links: []}).nodes[0];
  test.deepEqual([node.x0, node.x1, node.y0, node.y1], [55, 65, 50, 50]);
  test.end();
});

tape("unlinked nodes retain their fixed value proportions", function(test) {
  var sankey = d3.sankey().nodeWidth(10).nodePadding(0).size([100, 80]);
  var nodes = sankey({nodes: [{fixedValue: 1}, {fixedValue: 3}], links: []}).nodes;
  test.deepEqual(nodes.map(function(node) { return [node.x0, node.y0, node.y1]; }), [[45, 0, 20], [45, 20, 80]]);
  test.end();
});

tape("a graph with only zero flows produces finite coordinates", function(test) {
  var graph = d3.sankey().size([100, 80])({nodes: [{}, {}], links: [{source: 0, target: 1, value: 0}]});
  var link = graph.links[0];
  test.deepEqual([link.width, link.y0, link.y1], [0, 40, 40]);
  test.end();
});
