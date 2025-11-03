module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      // Exclude jspdf from source-map-loader to fix build errors
      const rules = webpackConfig.module.rules || [];
      
      rules.forEach((rule) => {
        if (rule.enforce === 'pre' && rule.use && Array.isArray(rule.use)) {
          rule.use.forEach((useItem) => {
            if (useItem && useItem.loader && useItem.loader.includes('source-map-loader')) {
              // Add exclude for jspdf
              if (!rule.exclude) {
                rule.exclude = /node_modules[\\/]jspdf/;
              } else if (Array.isArray(rule.exclude)) {
                rule.exclude.push(/node_modules[\\/]jspdf/);
              } else {
                rule.exclude = [rule.exclude, /node_modules[\\/]jspdf/];
              }
            }
          });
        }
      });
      
      return webpackConfig;
    },
  },
};

