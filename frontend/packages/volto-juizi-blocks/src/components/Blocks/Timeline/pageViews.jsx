/**
 * Prepares pages for timelines. Volto's page views (config.views) are
 * wrapped, so the page each one gets has a timeline's blocks grouped under
 * its start (model.js, groupTimelines). No file of Volto's or a theme's is
 * overridden, so this works with any theme's or site's own RenderBlocks.
 */
import React, { useMemo } from 'react';
import config from '@plone/volto/registry';
import { groupTimelines } from './model';

const wrappers = new WeakMap();
const wrapped = new WeakSet();

export const withTimelines = (View) => {
  if (!View || typeof View === 'string' || wrapped.has(View)) return View;
  if (!wrappers.has(View)) {
    const PageView = (props) => {
      const content = useMemo(
        () => groupTimelines(props.content),
        [props.content],
      );
      return <View {...props} content={content} />;
    };
    // Volto names the page's body class after it
    PageView.displayName = View.displayName;
    wrappers.set(View, PageView);
    wrapped.add(PageView);
  }
  return wrappers.get(View);
};

const wrapAll = (views = {}) =>
  Object.fromEntries(
    Object.entries(views).map(([name, View]) => [name, withTimelines(View)]),
  );

/**
 * A store extender (config.settings.storeExtenders): Volto runs these once
 * every add-on is configured and before anything is drawn, so views other
 * add-ons register are covered too. Safe to run again (the server does, for
 * each request).
 */
export const wrapPageViews = (stack) => {
  const { views } = config;
  views.defaultView = withTimelines(views.defaultView);
  views.contentTypesViews = wrapAll(views.contentTypesViews);
  views.layoutViews = wrapAll(views.layoutViews);
  return stack;
};
