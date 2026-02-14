/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: 'sst-cats-api',
      removal: input?.stage === 'production' ? 'retain' : 'remove',
      protect: ['production'].includes(input?.stage),
      home: 'aws',
    };
  },
  async run() {
    const vpc = new sst.aws.Vpc('CatsVpc');
    const cluster = new sst.aws.Cluster('CatsCluster', { vpc });
    const service = new sst.aws.Service('CatsService', {
      cluster,
      memory: '0.5 GB',
      cpu: '0.25 vCPU',
      image: {
        context: '.',
        dockerfile: 'Dockerfile',
      },
      scaling: {
        min: 1,
        max: 2,
        cpuUtilization: 50,
        memoryUtilization: 80,
      },
      capacity: {
        fargate: { base: 1, weight: 1 },
        spot: { weight: 1 },
      },
      // Ensures 100% capacity is always available during deployment
      deploymentConfiguration: {
        minimumHealthyPercent: 100,
        maximumPercent: 200,
      },
      loadBalancer: {
        rules: [
          {
            listen: '80/http',
            forward: '3000/http',
          },
        ],
      },
      dev: {
        command: 'npm run start',
      },
    });
  },
});
