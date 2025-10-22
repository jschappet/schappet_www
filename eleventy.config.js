const dayjs = require("dayjs");
const { execSync } = require('child_process')

module.exports = function (config) {

  config.on('eleventy.after', () => {
    execSync(`npx pagefind  --glob "**/*.html" --site '_site' `, { encoding: 'utf-8' } )
  });

  // Pass-through images
  config.addPassthroughCopy("./src/images");
  config.addPassthroughCopy("./src/blog/**/*.{png,jpg,jpeg,gif,svg}");


  // Add Date filters
  config.addFilter("date", (dateObj) => {
    return dayjs(dateObj).format("MMMM D, YYYY");
  });


  config.addFilter("sitemapDate", (dateObj) => {
    return dayjs(dateObj).toISOString();
  });

  config.addFilter("year", () => {
    return dayjs().format("YYYY");
  });

  // Add pages collection
  config.addCollection("pages", function (collections) {
    return collections.getFilteredByTag("page").sort(function (a, b) {
      return a.data.order - b.data.order;
    });
  });

  return {
    markdownTemplateEngine: "njk",
    dir: {
      input: "src"
    },
  };
};
