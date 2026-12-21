---
layout: default
permalink: /publications/
title: Publications
nav: true
nav_order: 2
---

<div class="publication-heading">
  <h1 class="page-heading"><span lang="en">Publications</span><span lang="zh-Hans">全部论文</span></h1>
  {% include bib_search.liquid %}
</div>

{% if site.bib_search %}

  <div id="publication-results" role="status" aria-atomic="true" class="sr-only"></div>
{% endif %}

<div class="publications" id="publication-list">
{% bibliography %}
</div>
