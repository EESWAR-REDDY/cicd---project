Ansible playbook to deploy the Car Rental app to a Kubernetes cluster

Usage (local machine with kubectl configured):

1. Build & deploy (no kind):

```bash
ansible-playbook -i hosts.ini deploy-k8s.yml
```

2. If you use `kind` set `use_kind: true` to load the image into the kind cluster:

```bash
ansible-playbook -i hosts.ini deploy-k8s.yml -e use_kind=true -e kind_name=kind
```

Notes:
- The playbook builds a Docker image named `project-app:latest` by default. Change the `image` var in the playbook to push to a registry.
- `kubectl` must be installed and configured for the target cluster.
- The Kubernetes manifests live in the `k8s/` folder and are applied in the `car-rental` namespace.
